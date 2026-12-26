"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EASE_UI } from "@/lib/motion";

/**
 * Opens and closes its content's height, so what's around it never jumps.
 * Keep any spacing inside the content: this wrapper has none, even in a `space-y` parent.
 */
export function Unfold({ show, children }: { show: boolean; children: React.ReactNode }) {
  const [moving, setMoving] = useState(false);
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.24, ease: EASE_UI }}
          // Clipped only while moving, so dropdowns inside aren't cut off
          style={{ overflow: moving ? "hidden" : "visible" }}
          onAnimationStart={() => setMoving(true)}
          onAnimationComplete={() => setMoving(false)}
          className="mb-0!"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
