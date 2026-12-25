"use client";

import React, { useEffect, useRef, useState } from "react";
import { ORNAMENTS } from "@/components/landing/vineArt";

type Point = [number, number];
type OrnamentName = "scales" | "scroll" | "book" | "gavel" | "quill" | "sprout";

interface Seam {
  /** Which way the vine grows along this boundary. */
  to: "right" | "left";
  /** Colour that spills over the boundary, so the two sections meet in a soft, uneven line. */
  fill?: string;
  /** The colour comes from the section below and rises, instead of hanging down from above. */
  rises?: boolean;
  ornament?: { name: OrnamentName; at: number; hangs?: boolean };
  /** The vine carries on down the margin of the next section (wide screens only). */
  runsOn?: boolean;
  roots?: boolean;
  /** Where the vine ends, as a share of the width. */
  endsAt?: number;
}

/** Leaves in vine_leaves.webp, side by side, each with its stalk at the bottom centre. */
const LEAF_KINDS = 3;

const WHITE = "#ffffff";
/** Same as the deepest soil in GrowingTree. */
const SOIL = "#9d7e5b";

/** One entry per boundary, from the hero down to the footer. */
const SEAMS: Seam[] = [
  { to: "right", ornament: { name: "scales", at: 0.8, hangs: true }, runsOn: true },
  { to: "left", fill: WHITE },
  { to: "right", fill: SOIL, roots: true, runsOn: true },
  { to: "left", fill: WHITE, ornament: { name: "scroll", at: 0.74, hangs: true }, runsOn: true },
  { to: "right", fill: "#faf8f5", ornament: { name: "book", at: 0.22 }, runsOn: true },
  { to: "left", fill: WHITE, rises: true, ornament: { name: "gavel", at: 0.8 } },
  { to: "right", runsOn: true },
  { to: "left", ornament: { name: "quill", at: 0.24 }, runsOn: true },
  { to: "right", endsAt: 0.2 },
];

/** Room above and below a boundary for leaves, bends and hanging ornaments. */
const ABOVE = 96;
const BELOW = 170;

interface Leaf {
  x: number;
  y: number;
  size: number;
  turn: number;
  art: number;
  from: number;
}

interface Segment {
  key: string;
  seam?: number;
  top: number;
  height: number;
  stem?: Point[];
  leaves: Leaf[];
  /** Start and end of the growth, in percent of the way through the screen. */
  range: [number, number];
  edge?: { d: string; fill: string; line: boolean };
  ornament?: { name: OrnamentName; x: number; y: number; size: number; hangs: boolean; from: number };
  roots?: boolean;
}

/** Same leaves on every visit. */
const random = (seed: number) => {
  let s = seed * 7919 + 17;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

/** A smooth curve through the points, sampled every few pixels. */
function smooth(points: Point[]): Point[] {
  const p = [points[0], ...points, points[points.length - 1]];
  const out: Point[] = [];
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, d] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    const steps = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 12));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const at = (n: 0 | 1) =>
        0.5 *
        (2 * b[n] +
          (c[n] - a[n]) * t +
          (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
          (-a[n] + 3 * b[n] - 3 * c[n] + d[n]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

const toPath = (points: Point[]) => "M" + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

/** A thinner shoot that winds around the main stem. */
const twine = (stem: Point[]) =>
  stem.map(([x, y], i): Point => {
    const [ax, ay] = stem[Math.max(0, i - 1)];
    const [bx, by] = stem[Math.min(stem.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const offset = Math.sin(i / 1.75) * 5.5;
    return [x - ((by - ay) / length) * offset, y + ((bx - ax) / length) * offset];
  });

function growLeaves(
  stem: Point[],
  gap: number,
  size: number,
  rand: () => number,
  progress: (share: number) => number,
  clear: (x: number, y: number, side: number) => boolean,
): Leaf[] {
  const leaves: Leaf[] = [];
  let travelled = gap * 0.6;
  let side = 1;
  for (let i = 1; i < stem.length; i++) {
    const dx = stem[i][0] - stem[i - 1][0];
    const dy = stem[i][1] - stem[i - 1][1];
    travelled += Math.hypot(dx, dy);
    if (travelled < gap) continue;
    travelled = rand() * gap * 0.35;
    side = -side;
    const [x, y] = stem[i];
    if (!clear(x, y, side)) continue;
    const along = (Math.atan2(dy, dx) * 180) / Math.PI;
    leaves.push({
      x,
      y,
      size: size * (0.78 + rand() * 0.5),
      turn: along + 90 + side * (48 + rand() * 34),
      art: Math.floor(rand() * LEAF_KINDS),
      from: progress(i / (stem.length - 1)),
    });
  }
  return leaves;
}

/** Lays the vine along the boundaries of the page as it is laid out right now. */
function layOut(width: number, screen: number, edges: number[]): Segment[] {
  const wide = width >= 1340;
  const phone = width < 640;
  const margin = (width - 1152) / 2;
  const sideX = { left: margin * 0.46, right: width - margin * 0.46 };
  const segments: Segment[] = [];

  SEAMS.forEach((seam, i) => {
    const y = edges[i];
    if (y === undefined) return;
    const rand = random(i + 1);
    const swell = phone ? 8 : 15;
    const stretch = phone ? 58 : 128;
    const sign = seam.rises ? -1 : 1;
    const wave = (x: number) =>
      ABOVE +
      sign *
        (3 +
          swell *
            (1 + 0.65 * Math.sin(x / stretch + i * 1.9) + 0.35 * Math.sin(x / (stretch * 0.43) + i * 4.1)));

    const sign2 = seam.to === "right" ? 1 : -1;
    const comesFrom = seam.to === "right" ? "left" : "right";
    const arrives = wide && i > 0 && SEAMS[i - 1].runsOn;
    const leaves = wide && seam.runsOn;
    const outside = { left: -24, right: width + 24 };
    const startX = arrives ? sideX[comesFrom] : outside[comesFrom];
    const endX =
      seam.endsAt !== undefined
        ? width * (phone ? 0.3 : seam.endsAt)
        : leaves
          ? sideX[seam.to]
          : outside[seam.to];

    const range: [number, number] = seam.roots ? [34, 46] : [16, 50];
    const along = (share: number) => range[0] + (range[1] - range[0]) * share;
    const across = (x: number) => along(Math.min(1, Math.max(0, (x - startX) / (endX - startX || 1))));

    const segment: Segment = {
      key: `seam-${i}`,
      seam: i,
      top: y - ABOVE,
      height: ABOVE + BELOW,
      leaves: [],
      range,
      roots: seam.roots,
    };

    if (seam.fill) {
      const line: Point[] = [];
      for (let x = -10; x <= width + 10; x += 14)
        line.push([x, wave(x) + (seam.roots ? (rand() - 0.5) * 5 : 0)]);
      segment.edge = {
        d: `M-10 ${ABOVE - sign * 2}L${toPath(line).slice(1)}L${width + 10} ${ABOVE - sign * 2}Z`,
        fill: seam.fill,
        line: Boolean(seam.roots),
      };
    }

    if (seam.ornament) {
      const { name, at, hangs = false } = seam.ornament;
      const x = width * (phone ? (at > 0.5 ? 0.86 : 0.14) : at);
      const size = (phone ? 52 : 84) * (name === "scales" ? (phone ? 1.08 : 1.36) : 1);
      segment.ornament = { name, x, y: wave(x), size, hangs, from: across(x) };
    }

    if (seam.roots) {
      // The leafy vine starts again from one of the roots
      if (leaves) {
        const x = sideX[seam.to];
        segment.stem = smooth([
          [x, wave(x) - 4],
          [x + 5, ABOVE + 70],
          [x, ABOVE + BELOW],
        ]);
      }
    } else {
      const points: Point[] = arrives
        ? [
            [startX, 0],
            [startX, ABOVE - 58],
            [startX + sign2 * 12, ABOVE - 18],
          ]
        : [[startX, wave(startX)]];
      const from = startX + sign2 * (arrives ? 46 : 40);
      const to = endX - sign2 * (leaves ? 52 : 0);
      for (let x = from; (to - x) * sign2 > 20; x += sign2 * 40) points.push([x, wave(x)]);
      if (leaves)
        points.push([endX - sign2 * 13, wave(endX) + 22], [endX, wave(endX) + 66], [endX, ABOVE + BELOW]);
      else points.push([endX, wave(endX)]);
      segment.stem = smooth(points);
    }

    const o = segment.ornament;
    if (segment.stem)
      segment.leaves = growLeaves(
        segment.stem,
        phone ? 34 : 46,
        phone ? 21 : 27,
        rand,
        along,
        (x, _y, side) =>
          !o || Math.abs(x - o.x) > o.size * 0.46 || (o.hangs ? side * sign2 < 0 : side * sign2 > 0),
      );
    if (seam.endsAt !== undefined) {
      const size = phone ? 46 : 62;
      segment.ornament = {
        name: "sprout",
        x: endX,
        y: wave(endX) + 3,
        size,
        hangs: false,
        from: range[1] - 6,
      };
    }
    segments.push(segment);

    if (leaves && edges[i + 1] !== undefined) {
      const top = y + BELOW;
      const height = edges[i + 1] - ABOVE - top;
      if (height > 60) {
        const x = sideX[seam.to];
        const sway: Point[] = [[x, 0]];
        const bends = Math.max(1, Math.round(height / 130));
        for (let k = 1; k < bends; k++) sway.push([x + (k % 2 ? 9 : -9), (height * k) / bends]);
        sway.push([x, height]);
        const stem = smooth(sway);
        // The tip stays about three quarters down the screen
        const at = (leafY: number) => (100 * (leafY + screen * 0.26)) / (screen + height);
        segments.push({
          key: `run-${i}`,
          top,
          height,
          stem,
          leaves: growLeaves(
            stem,
            74,
            26,
            rand,
            (share) => at(height * share),
            () => true,
          ),
          range: [at(0), at(height)],
        });
      }
    }
  });
  return segments;
}

const vars = (values: Record<string, string>) => values as React.CSSProperties;

function VineSegment({ segment, width }: { segment: Segment; width: number }) {
  const { stem, ornament, edge, height, range } = segment;
  const shoot = stem && toPath(twine(stem));
  const main = stem && toPath(stem);
  return (
    <div
      data-seam={segment.seam}
      className="legit-vine absolute inset-x-0"
      style={{ top: segment.top, height }}
    >
      <div className="absolute inset-0">
        {segment.roots && (
          <div className="absolute inset-x-0 overflow-clip" style={{ top: ABOVE, height: BELOW }}>
            <div className="legit-vine-roots h-full bg-[url(/images/vine_roots.webp)] bg-[length:auto_100%] bg-top bg-repeat-x max-sm:bg-[length:auto_62%]" />
          </div>
        )}
        {edge && (
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
          >
            <path d={edge.d} fill={edge.fill} />
            {edge.line && <path d={edge.d} fill="none" stroke="#4a3018" strokeWidth="1.6" opacity="0.55" />}
          </svg>
        )}
        {main && (
          <div style={vars({ "--from": `${range[0].toFixed(1)}%`, "--to": `${range[1].toFixed(1)}%` })}>
            <svg
              className="legit-vine-stem absolute inset-0 h-full w-full"
              viewBox={`0 0 ${width} ${height}`}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path pathLength={1} d={shoot} stroke="#4a3018" strokeWidth="3.6" />
              <path pathLength={1} d={shoot} stroke="#9cc257" strokeWidth="1.7" />
              <path pathLength={1} d={main} stroke="#4a3018" strokeWidth="6.4" />
              <path pathLength={1} d={main} stroke="#7a9a42" strokeWidth="3.6" />
            </svg>
            <span
              className="legit-vine-tip absolute left-0 top-0 hidden"
              style={{ offsetPath: `path("${main}")` }}
            >
              {[90, 32, 148].map((turn) => (
                <span
                  key={turn}
                  className="absolute block origin-bottom bg-[url(/images/vine_leaves.webp)] bg-[length:300%_100%] bg-center"
                  style={
                    turn === 90
                      ? { width: 26, height: 26, left: -14, top: -26, transform: `rotate(${turn}deg)` }
                      : { width: 17, height: 17, left: -10, top: -17, transform: `rotate(${turn}deg)` }
                  }
                />
              ))}
            </span>
          </div>
        )}
        {segment.leaves.map((leaf, i) => (
          <span
            key={i}
            className="legit-vine-leaf absolute block origin-bottom bg-[url(/images/vine_leaves.webp)] bg-[length:300%_100%]"
            style={{
              left: leaf.x - leaf.size / 2,
              top: leaf.y - leaf.size,
              width: leaf.size,
              height: leaf.size,
              backgroundPositionX: `${leaf.art * 50}%`,
              ...vars({
                "--turn": `${leaf.turn.toFixed(0)}deg`,
                "--from": `${leaf.from.toFixed(1)}%`,
                "--to": `${(leaf.from + 7).toFixed(1)}%`,
              }),
            }}
          />
        ))}
        {ornament && (
          <div
            className={`absolute ${ornament.hangs ? "legit-vine-hangs origin-top" : "legit-vine-sits origin-bottom"}`}
            style={{
              left: ornament.x - ornament.size / 2,
              top: ornament.hangs ? ornament.y - 3 : ornament.y - ornament.size + 6,
              width: ornament.size,
              height: ornament.size,
              ...vars({
                "--from": `${ornament.from.toFixed(1)}%`,
                "--to": `${(ornament.from + 16).toFixed(1)}%`,
              }),
            }}
          >
            {ornament.name === "scales" ? (
              <img src="/images/vine_scales.webp" alt="" width={316} height={338} className="h-auto w-full" />
            ) : (
              <svg viewBox="0 0 100 100" className="h-full w-full">
                {ORNAMENTS[ornament.name]}
              </svg>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * One vine that grows from the hero to the footer and ties the sections together. It follows
 * every boundary, runs down the page margins in between, and grows as the reader scrolls.
 * Place it inside the positioned element that holds <main> and the footer.
 */
export function PageVine() {
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<{ width: number; segments: Segment[] } | null>(null);

  useEffect(() => {
    const holder = ref.current;
    const page = holder?.parentElement;
    if (!holder || !page) return;
    let timer = 0;
    let width = 0;
    let screen = 0;

    const boundaries = () =>
      [...page.querySelectorAll<HTMLElement>("main > section, footer")].slice(1).map((el) => el.offsetTop);
    const draw = () => {
      // Phones resize the window when the address bar hides: only a new width counts
      if (page.clientWidth !== width) {
        width = page.clientWidth;
        screen = window.innerHeight;
      }
      setPage({ width, segments: layOut(width, screen, boundaries()) });
    };

    // An opening answer moves everything below it: follow at once, redraw when it settles
    const observer = new ResizeObserver(() => {
      const edges = boundaries();
      holder.querySelectorAll<HTMLElement>("[data-seam]").forEach((el) => {
        el.style.top = `${edges[Number(el.dataset.seam)] - ABOVE}px`;
      });
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, width ? 160 : 0);
    });
    observer.observe(page);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // Only the stretches near the screen are drawn, so the rest costs nothing while scrolling
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-near", e.isIntersecting)),
      { rootMargin: "400px" },
    );
    ref.current?.querySelectorAll(".legit-vine").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [page]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-x-clip">
      {page?.segments.map((segment) => (
        <VineSegment key={segment.key} segment={segment} width={page.width} />
      ))}
    </div>
  );
}
