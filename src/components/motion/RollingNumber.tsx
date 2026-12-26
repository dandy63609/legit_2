"use client";

import React, { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A formatted number ("Rp 49.000") whose digits roll like an odometer when it changes.
 * When it gains or loses a digit, the others slide over instead of jumping.
 */
export function RollingNumber({ text }: { text: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const shownLength = useRef(text.length);

  const start = text.search(/\d/);
  const prefix = text.slice(0, start);
  const chars = [...text.slice(start)];

  useLayoutEffect(() => {
    const added = text.length - shownLength.current;
    shownLength.current = text.length;
    const root = ref.current;
    if (!root || added === 0 || reduced) return;
    const timing = { duration: 360, easing: "cubic-bezier(0.2, 0, 0, 1)" };
    [...root.children].forEach((slot, i) => {
      slot.animate(
        i < added
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ transform: `translateX(${-added}ch)` }, { transform: "none" }],
        timing
      );
    });
  }, [text, reduced]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="select-none">
        {prefix}
        <span ref={ref}>
          {chars.map((char, i) => {
            // Counted from the right, so the thousands stay the thousands
            const place = chars.length - i;
            const digit = DIGITS.indexOf(char);
            return digit < 0 ? (
              <span key={place} className="inline-block">
                {char}
              </span>
            ) : (
              <span key={place} className="legit-digit">
                <span className="invisible">0</span>
                <span
                  className="legit-digit-reel"
                  style={{ transform: `translateY(${digit * -10}%)`, transitionDelay: `${i * 30}ms` }}
                >
                  {DIGITS.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      </span>
    </>
  );
}
