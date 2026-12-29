"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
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

/**
 * Ivy cut out of hero_statue.webp: the strand that hangs from Lady Justice's scale, in short
 * stretches with the leaves, curls and buds spaced as they are there. vine_sprigs.svg holds the
 * stretches side by side, each followed by its mirror image. The stem runs top to bottom through
 * the middle of each cell and is drawn separately, so it can bend.
 */
const IVY = [0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 6, 7];
const IVY_PAIR = 8;
const IVY_KINDS = 10;
/** Sizes in pixels of the statue artwork: a cell, the stretch of stem it covers, and the stem. */
const CELL = 80;
const STRETCH = 57;
const STEM = { outline: 2.9, core: 1.2 };
/** Same colours as the stem on the statue. */
const INK = { outline: "#4a3a24", core: "#8a7a52" };
/** The page vine is a little larger than the strand it grows from, so it reads from a distance. */
const GROWTH = 1.3;

const WHITE = "#ffffff";

/** One entry per boundary, from the hero down to the footer. The first vine starts on the statue. */
const SEAMS: Seam[] = [
  { to: "right", ornament: { name: "scales", at: 0.8, hangs: true }, runsOn: true },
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
  /** Drawn at exactly the size of the strand on the statue. */
  exact?: boolean;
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
    const steps = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5));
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

/** Dresses a stem in ivy. `sizeAt` is the size of a statue pixel on screen at each share of the way. */
function growIvy(
  stem: Point[],
  sizeAt: (share: number) => number,
  rand: () => number,
  progress: (share: number) => number,
  clear: (x: number) => boolean,
): Leaf[] {
  const lengths = [0];
  for (let i = 1; i < stem.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(stem[i][0] - stem[i - 1][0], stem[i][1] - stem[i - 1][1]));
  const total = lengths[lengths.length - 1];
  const pointAt = (length: number): Point => {
    const i = Math.max(1, lengths.findIndex((l) => l >= Math.min(length, total)));
    const t = (Math.min(Math.max(length, 0), total) - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    return [0, 1].map((n) => stem[i - 1][n] + (stem[i][n] - stem[i - 1][n]) * t) as Point;
  };
  const angle = (from: Point, to: Point) => (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;

  const leaves: Leaf[] = [];
  let last = -1;
  let start = 0;
  while (start < total) {
    const scale = sizeAt(start / total);
    let stretch = STRETCH * scale;
    const ends = () => [start, start + stretch / 2, start + stretch].map(pointAt);
    let [a, m, b] = ends();
    const bend = Math.abs(((angle(m, b) - angle(a, m) + 540) % 360) - 180);
    // Where the stem turns, a whole stretch would come away from it: a pair of leaves follows instead
    const turns = bend > 11;
    if (turns) {
      stretch *= 0.48;
      [a, m, b] = ends();
    }
    if (start + stretch * 0.6 > total) break;
    let art = IVY[Math.floor(rand() * IVY.length)];
    if (art >> 1 === last >> 1) art = (art + 2) % IVY_PAIR;
    if (turns) art = IVY_PAIR + (rand() < 0.5 ? 1 : 0);
    last = art;
    // Rests on the stem where it bows between the two ends
    const x = (a[0] + b[0] + 2 * m[0]) / 4;
    const y = (a[1] + b[1] + 2 * m[1]) / 4;
    if (clear(x))
      leaves.push({
        x,
        y,
        size: CELL * scale,
        turn: angle(a, b) - 90,
        art,
        from: progress((start + stretch * 0.4) / total),
      });
    start += stretch;
  }
  return leaves;
}

/**
 * Lays the vine along the boundaries of the page as it is laid out right now. `root` is the tip of
 * the ivy hanging from the scale, where the vine painted on the statue hands over to this one.
 */
function layOut(
  width: number,
  screen: number,
  edges: number[],
  root: Point | null,
  scale: number,
): Segment[] {
  const wide = width >= 1340;
  const phone = width < 640;
  const margin = (width - 1152) / 2;
  const sideX = { left: margin * 0.46, right: width - margin * 0.46 };
  const page = scale * GROWTH;
  const segments: Segment[] = [];

  // The strand leaves the scale to the left, as it is painted, then falls to the first boundary
  let landing: number | null = null;
  if (root && edges[0] - ABOVE - root[1] > 40) {
    const reach = Math.max(8, Math.min(40, root[0] - 13));
    const top = root[1];
    const height = edges[0] - ABOVE - top;
    landing = root[0] - reach;
    const stem = smooth([
      [root[0], 0],
      [root[0] - reach * 0.42, 5],
      [root[0] - reach * 0.86, 24],
      [landing - 3, Math.max(48, height * 0.42)],
      [landing + 2, Math.max(70, height * 0.74)],
      [landing, height],
    ]);
    // Grown most of the way by the time the first boundary takes over
    const scrolled = 0.16 * (screen + ABOVE + BELOW) - screen + edges[0] - ABOVE;
    const share = (scroll: number) => (100 * (scroll + screen - top)) / (screen + height);
    const until = share(Math.max(scrolled, 0)) + 1;
    const range: [number, number] = [Math.min(share(0) - 9, until - 14), until];
    segments.push({
      key: "root",
      top,
      height,
      stem,
      exact: true,
      leaves: growIvy(
        stem,
        (t) => scale * (1 + (GROWTH - 1) * t),
        random(41),
        (t) => range[0] + (range[1] - range[0]) * t,
        () => true,
      ),
      range,
    });
  }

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
    const arrives = i === 0 ? landing !== null : wide && SEAMS[i - 1].runsOn;
    const leaves = wide && seam.runsOn;
    const outside = { left: -24, right: width + 24 };
    const startX =
      i === 0 && landing !== null ? landing : arrives ? sideX[comesFrom] : outside[comesFrom];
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
      segment.leaves = growIvy(
        segment.stem,
        () => page,
        rand,
        along,
        (x) => !o || Math.abs(x - o.x) > o.size * (o.hangs ? 0.16 : 0.36),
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

    // A second shoot turns the other way, so the vine still spans the whole width
    if (i === 0 && landing !== null && landing > 120) {
      const x = landing;
      const shoot: Point[] = [[x, ABOVE - 62], [x - 7, ABOVE - 34], [x - 30, wave(x - 30) - 5]];
      for (let to = x - 74; to > 0; to -= 40) shoot.push([to, wave(to)]);
      shoot.push([-24, wave(-24)]);
      const stem = smooth(shoot);
      segments.push({
        key: "shoot",
        seam: i,
        top: segment.top,
        height: segment.height,
        stem,
        leaves: growIvy(stem, () => page, random(43), along, () => true),
        range,
      });
    }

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
          leaves: growIvy(
            stem,
            () => page,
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

function VineSegment({ segment, width, scale }: { segment: Segment; width: number; scale: number }) {
  const { stem, ornament, edge, height, range } = segment;
  const size = segment.exact ? scale * 1.1 : scale * GROWTH;
  const cell = CELL * size;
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
              className="legit-vine-stem absolute inset-0 h-full w-full overflow-visible"
              viewBox={`0 0 ${width} ${height}`}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path pathLength={1} d={main} stroke={INK.outline} strokeWidth={STEM.outline * size} />
              <path pathLength={1} d={main} stroke={INK.core} strokeWidth={STEM.core * size} />
            </svg>
            <span
              className="legit-vine-tip absolute left-0 top-0 hidden"
              style={{ offsetPath: `path("${main}")` }}
            >
              {/* Young leaves at the growing end */}
              <span
                className="absolute block -rotate-90 bg-[url(/images/vine_sprigs.svg)] bg-[length:1000%_100%]"
                style={{
                  width: cell,
                  height: cell,
                  left: -cell / 2,
                  top: -cell / 2,
                  backgroundPositionX: `${(IVY_PAIR * 100) / (IVY_KINDS - 1)}%`,
                }}
              />
            </span>
          </div>
        )}
        {segment.leaves.map((leaf, i) => (
          <span
            key={i}
            className="legit-vine-leaf absolute block bg-[url(/images/vine_sprigs.svg)] bg-[length:1000%_100%]"
            style={{
              left: leaf.x - leaf.size / 2,
              top: leaf.y - leaf.size / 2,
              width: leaf.size,
              height: leaf.size,
              backgroundPositionX: `${(leaf.art * 100) / (IVY_KINDS - 1)}%`,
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
  const { locale } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<{ width: number; scale: number; segments: Segment[] } | null>(null);

  useEffect(() => {
    const holder = ref.current;
    const page = holder?.parentElement;
    if (!holder || !page) return;
    let timer = 0;
    let width = 0;
    let screen = 0;

    const boundaries = () =>
      [...page.querySelectorAll<HTMLElement>("main > section, footer")].slice(1).map((el) => el.offsetTop);
    /** The statue in use (phone or desktop) says where on it the vine starts. */
    const findRoot = (): { at: Point; scale: number } | null => {
      const statue = [...page.querySelectorAll<HTMLElement>("[data-vine-start]")].find((el) => el.offsetWidth);
      if (!statue?.dataset.vineStart) return null;
      const [x, y, artWidth] = statue.dataset.vineStart.split(" ").map(Number);
      const at: Point = [statue.offsetWidth * x, statue.offsetHeight * y];
      // Layout position, so the statue rising into place on load doesn't shift the vine
      for (let el: Element | null = statue; el instanceof HTMLElement && el !== page; el = el.offsetParent) {
        at[0] += el.offsetLeft;
        at[1] += el.offsetTop;
      }
      return { at, scale: statue.offsetWidth / artWidth };
    };
    const draw = () => {
      // Phones resize the window when the address bar hides: only a new width counts
      if (page.clientWidth !== width) {
        width = page.clientWidth;
        screen = window.innerHeight;
      }
      const root = findRoot();
      const scale = root?.scale ?? 0.46;
      setPage({ width, scale, segments: layOut(width, screen, boundaries(), root?.at ?? null, scale) });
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
  }, [locale]);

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
        <VineSegment key={segment.key} segment={segment} width={page.width} scale={page.scale} />
      ))}
    </div>
  );
}
