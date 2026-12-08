"use client";

import React, { useEffect, useRef, useState } from "react";

interface LeafMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  colorPrefix: string;
  isLeaf: boolean;
  tilt: number;
  swayPhase: number;
}

interface HeroForestWindCanvasProps {
  imageSrc: string;
}

const SAMPLE_W = 140;
const SAMPLE_H = 88;

/** Strictly detects botanical green foliage pixels (excludes white/cream sky & pale mist) */
function isGreenFoliagePixel(r: number, g: number, b: number): boolean {
  const brightness = r + g + b;
  return brightness < 670 && g > 50 && g > r + 8 && g > b + 6;
}

export function HeroForestWindCanvas({ imageSrc }: HeroForestWindCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let visible = true;
    let width = Math.max(1, wrap.clientWidth);
    let height = Math.max(1, wrap.clientHeight);
    let isDesktop = width >= 1024;
    let maxParticles = isDesktop ? 140 : 42;
    let dpr = isDesktop ? Math.min(window.devicePixelRatio || 1, 1.25) : 1;
    let imageReady = false;

    // Precomputed O(1) green foliage mask & color sampler (zero getImageData per frame)
    const samplerCanvas = document.createElement("canvas");
    samplerCanvas.width = SAMPLE_W;
    samplerCanvas.height = SAMPLE_H;
    const samplerCtx = samplerCanvas.getContext("2d", {
      willReadFrequently: true,
    });
    let samplerData: Uint8ClampedArray | null = null;
    const greenMask = new Uint8Array(SAMPLE_W * SAMPLE_H);
    let greenTopNormV = 0.36;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => {
      imageReady = true;
      if (samplerCtx) {
        samplerCtx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
        samplerCtx.drawImage(img, 0, 0, SAMPLE_W, SAMPLE_H);
        try {
          samplerData = samplerCtx.getImageData(
            0,
            0,
            SAMPLE_W,
            SAMPLE_H
          ).data;
          let firstGreenRow = SAMPLE_H;
          for (let py = 0; py < SAMPLE_H; py += 1) {
            let rowHits = 0;
            for (let px = 0; px < SAMPLE_W; px += 1) {
              const i = py * SAMPLE_W + px;
              const d = i * 4;
              const ok = isGreenFoliagePixel(
                samplerData[d],
                samplerData[d + 1],
                samplerData[d + 2]
              );
              greenMask[i] = ok ? 1 : 0;
              if (ok) rowHits += 1;
            }
            if (rowHits >= 5 && firstGreenRow === SAMPLE_H) {
              firstGreenRow = py;
            }
          }
          greenTopNormV = Math.max(0.22, firstGreenRow / SAMPLE_H);
        } catch {
          samplerData = null;
        }
      }
      wake();
    };

    const pointer = {
      x: 0,
      y: 0,
      lastX: 0,
      lastY: 0,
      overGreen: false,
      speed: 0,
    };

    const motes: LeafMote[] = [];

    const resize = () => {
      width = Math.max(1, wrap.clientWidth);
      height = Math.max(1, wrap.clientHeight);
      isDesktop = width >= 1024;
      maxParticles = isDesktop ? 140 : 42;
      dpr = isDesktop ? Math.min(window.devicePixelRatio || 1, 1.25) : 1;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getCoverRect = () => {
      if (!imageReady || !img.naturalWidth || !img.naturalHeight) {
        return { dx: 0, dy: 0, dw: width, dh: height };
      }
      const scale = Math.max(
        width / img.naturalWidth,
        height / img.naturalHeight
      );
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      return { dx: (width - dw) * 0.5, dy: height - dh, dw, dh };
    };

    const sampleGreenAt = (
      x: number,
      y: number,
      cover: { dx: number; dy: number; dw: number; dh: number }
    ): { isGreen: boolean; r: number; g: number; b: number } => {
      if (!samplerData) {
        return { isGreen: y > height * 0.42, r: 94, g: 150, b: 72 };
      }
      const u = Math.min(0.99, Math.max(0, (x - cover.dx) / cover.dw));
      const v = Math.min(0.99, Math.max(0, (y - cover.dy) / cover.dh));
      const px = Math.floor(u * SAMPLE_W);
      const py = Math.floor(v * SAMPLE_H);
      const idx = py * SAMPLE_W + px;
      if (!greenMask[idx]) return { isGreen: false, r: 0, g: 0, b: 0 };
      const d = idx * 4;
      // Blend slightly toward sunlit cream/gold so motes sparkle naturally over deep green
      const sunny = Math.random() > 0.65;
      const r = sunny ? 250 : Math.min(255, samplerData[d] + 34);
      const g = sunny ? 241 : Math.min(255, samplerData[d + 1] + 44);
      const b = sunny ? 196 : Math.min(255, samplerData[d + 2] + 18);
      return { isGreen: true, r, g, b };
    };

    const spawnAt = (
      cx: number,
      cy: number,
      count: number,
      radius: number,
      cover: { dx: number; dy: number; dw: number; dh: number },
      boost = 1
    ) => {
      for (let i = 0; i < count; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const dist = Math.sqrt(Math.random()) * radius;
        const px = cx + Math.cos(a) * dist;
        const py = cy + Math.sin(a) * dist;
        const s = sampleGreenAt(px, py, cover);
        if (!s.isGreen) continue;

        if (motes.length >= maxParticles) motes.shift();
        motes.push({
          x: px,
          y: py,
          vx: (0.65 + Math.random() * 1.15 + Math.cos(a) * 0.5) * boost,
          vy: (-0.35 - Math.random() * 0.45 + Math.sin(a) * 0.35) * boost,
          size: 2.2 + Math.random() * 3.6,
          alpha: 0.72 + Math.random() * 0.25,
          life: 0,
          maxLife: 1.0 + Math.random() * 1.1,
          colorPrefix: `rgba(${s.r},${s.g},${s.b},`,
          isLeaf: Math.random() > 0.42,
          tilt: (Math.random() - 0.5) * 1.4,
          swayPhase: Math.random() * Math.PI * 2,
        });
      }
    };

    const spawnDriftingLeaf = (
      cover: { dx: number; dy: number; dw: number; dh: number },
      greenTopPx: number
    ) => {
      if (motes.length >= maxParticles) return;
      const px = Math.random() * width * 0.85;
      const py = greenTopPx + Math.random() * Math.max(40, height - greenTopPx);
      const s = sampleGreenAt(px, py, cover);
      if (!s.isGreen) return;

      motes.push({
        x: px,
        y: py,
        vx: 0.55 + Math.random() * 0.85,
        vy: -0.1 + (Math.random() - 0.45) * 0.35,
        size: 2.4 + Math.random() * 3.2,
        alpha: 0.55 + Math.random() * 0.32,
        life: 0,
        maxLife: 2.2 + Math.random() * 2.0,
        colorPrefix: `rgba(${s.r},${s.g},${s.b},`,
        isLeaf: Math.random() > 0.35,
        tilt: (Math.random() - 0.5) * 1.2,
        swayPhase: Math.random() * Math.PI * 2,
      });
    };

    let lastTime = 0;
    let elapsed = 0;

    const frame = (now: number) => {
      rafId = 0;
      if (!visible || document.hidden) return;

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const cover = getCoverRect();
      const greenTopPx = Math.max(0, cover.dy + cover.dh * greenTopNormV);

      // Spawn gentle ambient drifting leaves strictly within the green canopy
      if (imageReady && Math.random() < (isDesktop ? 0.32 : 0.16)) {
        spawnDriftingLeaf(cover, greenTopPx);
      }

      // On Desktop hover over green foliage, bloom delicate breeze sparkles/leaves
      if (imageReady && pointer.overGreen && pointer.speed > 0.6) {
        const count = Math.min(7, Math.max(2, Math.round(pointer.speed * 0.2)));
        spawnAt(pointer.x, pointer.y, count, 58, cover, 1);
        pointer.speed *= 0.72;
      }

      // Draw drifting leaves & sunlit sparkles (zero ctx.save/restore, <0.5ms/frame)
      for (let i = motes.length - 1; i >= 0; i -= 1) {
        const m = motes[i];
        m.life += dt;
        if (m.life >= m.maxLife) {
          motes.splice(i, 1);
          continue;
        }

        m.x += m.vx + Math.sin(elapsed * 1.4 + m.swayPhase) * 0.22;
        m.y += m.vy + Math.cos(elapsed * 2.1 + m.swayPhase) * 0.25;

        const p = m.life / m.maxLife;
        const fade = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
        const a = Math.max(0, m.alpha * fade);

        ctx.fillStyle = `${m.colorPrefix}${a.toFixed(2)})`;
        if (m.isLeaf) {
          ctx.beginPath();
          ctx.ellipse(
            m.x,
            m.y,
            m.size * 1.35,
            m.size * 0.52,
            m.tilt + Math.sin(elapsed * 2 + m.swayPhase) * 0.25,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!rafId && visible && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDesktop) return;
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        pointer.overGreen = false;
        return;
      }
      const cover = getCoverRect();
      const overGreen = sampleGreenAt(x, y, cover).isGreen;
      pointer.overGreen = overGreen;
      if (overGreen) {
        pointer.speed = Math.min(32, Math.hypot(x - pointer.lastX, y - pointer.lastY));
        pointer.lastX = x;
        pointer.lastY = y;
        pointer.x = x;
        pointer.y = y;
        wake();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      const cover = getCoverRect();
      if (sampleGreenAt(x, y, cover).isGreen) {
        spawnAt(x, y, isDesktop ? 16 : 10, 52, cover, 1.3);
        wake();
      }
    };

    const onPointerLeave = () => {
      pointer.overGreen = false;
    };

    const onVisibility = () => {
      if (!document.hidden) wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);

    const intersection = new IntersectionObserver(
      (entries) => {
        const vis = entries.some((e) => e.isIntersecting);
        visible = vis;
        setInView(vis);
        if (vis) wake();
      },
      { threshold: 0.02 }
    );
    intersection.observe(wrap);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    wake();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [imageSrc]);

  return (
    <div
      ref={wrapRef}
      data-paused={inView ? "false" : "true"}
      aria-hidden="true"
      className="dashboard-banner pointer-events-none absolute inset-0 z-[2] h-full w-full"
    >
      {/* Pure GPU CSS dappled sunlight & breeze light wave over the lower green canopy */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 28%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 28%, black 100%)",
        }}
      >
        <div className="dashboard-banner__light-pulse" />
        <div className="dashboard-banner__water-wave" />
      </div>

      {/* Ultra-lightweight drifting leaves & green-only hover sparkles */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
