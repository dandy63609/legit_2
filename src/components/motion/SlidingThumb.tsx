"use client";

import React from "react";
import { motion } from "motion/react";
import { EASE_UI } from "@/lib/motion";

/**
 * The marker behind the chosen option of a grid of buttons. It sits in the same grid cell as that
 * option, so options can have any width. Give each option `style={gridCell(index)}`.
 */
export function SlidingThumb({
  at,
  duration = 0.2,
  radius = 24,
  className = "",
  children,
}: {
  at: number;
  /** Seconds. */
  duration?: number;
  /** Corner radius in px: it stays round while the marker changes width. */
  radius?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.span
      aria-hidden="true"
      layout
      layoutDependency={at}
      transition={{ duration, ease: EASE_UI }}
      style={{ ...gridCell(at), borderRadius: radius }}
      className={`pointer-events-none ${className}`}
    >
      {children}
    </motion.span>
  );
}

export const gridCell = (index: number): React.CSSProperties => ({
  gridColumn: index + 1,
  gridRow: 1,
});
