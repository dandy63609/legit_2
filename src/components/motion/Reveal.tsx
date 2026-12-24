"use client";

import React, { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { EASE_TREE } from "@/lib/motion";

const FROM = {
  up: "translateY(32px) scale(1)",
  scale: "translateY(24px) scale(0.96)",
};

/** Fades and lifts its content in the first time it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  from = "up",
}: {
  children: React.ReactNode;
  className?: string;
  /** Seconds. Use small steps to stagger neighbours. */
  delay?: number;
  from?: keyof typeof FROM;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, transform: FROM[from] }}
      whileInView={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={reduced ? { duration: 0 } : { duration: 0.7, delay, ease: EASE_TREE }}
    >
      {children}
    </motion.div>
  );
}

/** Counts up to `value` when it scrolls into view. Writes the text directly: no re-renders. */
export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    if (!inView) {
      el.textContent = (0).toFixed(decimals);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: EASE_TREE,
      onUpdate: (v) => {
        el.textContent = v.toFixed(decimals);
      },
    });
    return () => controls.stop();
  }, [inView, reduced, value, decimals]);

  return <span ref={ref}>{value.toFixed(decimals)}</span>;
}
