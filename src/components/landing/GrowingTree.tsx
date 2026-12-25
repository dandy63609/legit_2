"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, type MotionValue } from "motion/react";

/**
 * The Kenari sketch in three layers of the same drawing, 1024 units wide:
 * roots and bare wood, the leafy original, and a map of when each part appears
 * (red: wood, green: leaves, blue: how dark the soil is).
 */
const LAYERS = ["/images/grow_wood.webp", "/images/grow_leaves.webp", "/images/grow_map.webp"];
const GROUND = 867;
const CROWN_TOP = 84;
const ROOT_DEPTH = 372;
const CROWN_WIDTH = 720;

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `
precision highp float;
uniform sampler2D wood, leaves, map;
uniform vec4 view;   // tree centre x, ground y, scale, canvas height
uniform vec3 grown;  // roots, wood, leaves: 0 to 1
const vec3 paper = vec3(.980, .957, .875);
const vec3 earth = vec3(.560, .425, .295);
void main() {
  vec2 px = vec2(gl_FragCoord.x, view.w - gl_FragCoord.y);
  vec2 art = (px - view.xy) / view.z + vec2(512., ${GROUND}.);
  vec2 uv = art / vec2(1024., 1240.);
  vec3 m = texture2D(map, uv).rgb;
  float front = art.y > ${GROUND}. ? grown.x : grown.y;
  vec4 w = texture2D(wood, uv) * smoothstep(0., .03, front * 1.03 - m.r);
  // Past the edges of the drawing the soil carries on, mirrored
  float soil = texture2D(map, vec2(1. - abs(1. - mod(uv.x, 2.)), uv.y)).b;
  vec3 c = mix(vec3(1.), earth, soil);
  c = c * (1. - w.a) + w.rgb;
  vec2 crown = art / vec2(1024., 672.);
  float inside = step(0., crown.y) * step(crown.y, 1.) * step(0., crown.x) * step(crown.x, 1.);
  vec4 l = texture2D(leaves, crown) * smoothstep(0., .05, grown.z * 1.05 - m.g) * inside;
  c = c * (1. - l.a) + l.rgb;
  // Ends in one plain colour, which PageVine continues into the next section
  float deep = smoothstep(90., 0., view.w - px.y);
  gl_FragColor = vec4(mix(c * paper, vec3(.616, .494, .357), deep), 1.);
}`;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/** 0 to 1 while `p` moves through [from, to]. */
const phase = (p: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)));
const ease = (t: number) => t * t * (3 - 2 * t);

function createPainter(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  images.forEach((image, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // The map holds numbers, not colours: keep the browser from adjusting them
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i < 2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, ["wood", "leaves", "map"][i]), i);
  });

  const view = gl.getUniformLocation(program, "view");
  const grown = gl.getUniformLocation(program, "grown");
  return (camera: number[], growth: number[]) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform4f(view, camera[0], camera[1], camera[2], canvas.height);
    gl.uniform3f(grown, growth[0], growth[1], growth[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/**
 * One sketched tree that grows while `progress` goes from 0 to 1: roots, wood, then leaves.
 * The view starts at the roots and rises until the whole tree fits between the two boxes.
 */
export function GrowingTree({
  progress,
  aboveRef,
  belowRef,
}: {
  progress: MotionValue<number>;
  aboveRef: React.RefObject<HTMLElement | null>;
  belowRef: React.RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paintRef = useRef<(() => void) | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let resizer: ResizeObserver | null = null;

    const start = async () => {
      const images = await Promise.all(LAYERS.map(loadImage));
      if (cancelled) return;
      const paint = createPainter(canvas, images);
      if (!paint) throw new Error("WebGL is not available");

      // Where the finished tree goes, in CSS pixels
      let box = { x: 0, top: 0, bottom: 0, height: 0, end: 1 };
      let density = 1;
      const measure = () => {
        const frame = canvas.getBoundingClientRect();
        // Same breakpoint as the layout, which counts the scrollbar; the canvas width does not
        const wide = window.matchMedia("(min-width: 1024px)").matches;
        const top = wide
          ? 84
          : (aboveRef.current?.getBoundingClientRect().bottom ?? 0) - frame.top + 4;
        const bottom =
          (belowRef.current?.getBoundingClientRect().top ?? frame.bottom) - frame.top - 8;
        density = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(frame.width * density);
        canvas.height = Math.round(frame.height * density);
        const end = Math.min(
          (bottom - top) / (GROUND - CROWN_TOP + ROOT_DEPTH),
          (frame.width * (wide ? 0.62 : 1)) / CROWN_WIDTH,
        );
        box = { x: frame.width * (wide ? 0.6 : 0.5), top, bottom, height: frame.height, end };
      };

      paintRef.current = () => {
        const p = progress.get();
        const rise = reduced ? 1 : ease(phase(p, 0.22, 0.72));
        const scale = box.end * (1.45 - 0.45 * rise);
        const treeHeight = (GROUND - CROWN_TOP + ROOT_DEPTH) * box.end;
        const finalGround =
          box.bottom - ROOT_DEPTH * box.end - (box.bottom - box.top - treeHeight) / 2;
        const firstGround = Math.max(box.top + 24, box.bottom - ROOT_DEPTH * box.end * 1.45 - 12);
        const ground = firstGround + (finalGround - firstGround) * rise;
        paint(
          [box.x * density, ground * density, scale * density],
          [0.22 + 0.78 * phase(p, 0, 0.36), phase(p, 0.31, 0.68), phase(p, 0.62, 1)],
        );
      };

      resizer = new ResizeObserver(() => {
        measure();
        paintRef.current?.();
      });
      resizer.observe(canvas);
      setState("ready");
    };

    // Loaded a little before the scene comes into view
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start().catch(() => !cancelled && setState("failed"));
      },
      { rootMargin: "1200px" },
    );
    observer.observe(canvas);

    const onLost = () => setState("failed");
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      cancelled = true;
      observer.disconnect();
      resizer?.disconnect();
      paintRef.current = null;
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, [progress, reduced, aboveRef, belowRef]);

  useMotionValueEvent(progress, "change", () => paintRef.current?.());

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <canvas
        ref={canvasRef}
        className={`h-full w-full transition-opacity duration-360 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
      />
      {state === "failed" && (
        <img
          src="/images/tree_kenari.png"
          alt=""
          className="absolute inset-0 m-auto h-[56%] w-auto object-contain"
        />
      )}
    </div>
  );
}
