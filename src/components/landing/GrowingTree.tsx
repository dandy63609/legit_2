"use client";

import React, { memo } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

/** Lines are drawn in order while `progress` goes from 0 to 1: [path, width, start, end]. */
const ROOTS: Stroke[] = [
  ["M120 262C116 280 98 286 78 296", 5, 0, 0.18],
  ["M120 262C124 282 142 286 164 296", 5, 0.04, 0.22],
  ["M120 262C120 280 118 290 120 306", 5, 0.08, 0.26],
];
const WOOD: Stroke[] = [
  ["M120 264C117 226 124 190 119 150", 13, 0.22, 0.48],
  ["M119 156C120 124 124 98 122 66", 8, 0.42, 0.62],
  ["M119 178C102 162 84 154 60 150", 6, 0.42, 0.58],
  ["M120 164C140 146 160 140 184 136", 6, 0.46, 0.62],
  ["M121 126C106 110 92 100 74 90", 5, 0.52, 0.66],
  ["M122 112C138 96 152 88 168 78", 5, 0.55, 0.68],
];
/** Leaf clusters: [x, y, size, start]. */
const LEAVES: [number, number, number, number][] = [
  [58, 146, 21, 0.62],
  [186, 132, 21, 0.65],
  [84, 128, 23, 0.68],
  [160, 118, 23, 0.7],
  [70, 88, 23, 0.73],
  [172, 76, 23, 0.75],
  [112, 96, 25, 0.78],
  [142, 62, 24, 0.81],
  [98, 58, 24, 0.84],
  [122, 36, 25, 0.87],
  [128, 126, 21, 0.9],
];

type Stroke = [d: string, width: number, start: number, end: number];

function Line({ stroke, progress }: { stroke: Stroke; progress: MotionValue<number> }) {
  const [d, width, start, end] = stroke;
  const pathLength = useTransform(progress, [start, end], [0, 1]);
  // A round cap would show as a dot before its line starts
  const opacity = useTransform(progress, [start, start + 0.01], [0, 1]);
  return (
    <motion.path
      d={d}
      strokeWidth={width}
      strokeLinecap="round"
      stroke="currentColor"
      style={{ pathLength, opacity }}
    />
  );
}

function Leaf({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const [x, y, size, start] = LEAVES[index];
  const scale = useTransform(progress, [start, start + 0.1], [0, 1]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g style={{ scale, transformOrigin: "0px 0px" }}>
        <circle
          r={size}
          className={
            index % 3 === 0
              ? "fill-tunas-leaf"
              : index % 3 === 1
                ? "fill-light-inverse-primary"
                : "fill-[#7DB56A]"
          }
        />
        <path
          d={`M${-size * 0.4} ${size * 0.25}C${-size * 0.1} ${-size * 0.1} ${size * 0.2} ${-size * 0.25} ${size * 0.5} ${-size * 0.35}`}
          className="stroke-light-primary/35"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </motion.g>
    </g>
  );
}

/** Roots, trunk, then leaves, grown by scrolling: the three seasons of the test. */
export const GrowingTree = memo(function GrowingTree({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  return (
    <svg viewBox="0 0 240 312" fill="none" aria-hidden="true" className={className}>
      <g className="text-tunas-cream/55">
        {ROOTS.map((s) => (
          <Line key={s[0]} stroke={s} progress={progress} />
        ))}
      </g>
      <path d="M20 264H220" className="stroke-tunas-cream/40" strokeWidth="2" strokeLinecap="round" />
      <g className="text-tunas-cream">
        {WOOD.map((s) => (
          <Line key={s[0]} stroke={s} progress={progress} />
        ))}
      </g>
      {LEAVES.map((_, i) => (
        <Leaf key={i} index={i} progress={progress} />
      ))}
    </svg>
  );
});
