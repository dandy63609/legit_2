import React from "react";
import { SlidingThumb } from "@/components/motion/SlidingThumb";

/** A glass thumb, slightly taller than its track. It glows leaf green, or sun gold when `warm`. */
export function GlassThumb({ at, warm }: { at: number; warm: boolean }) {
  const fade = "transition-opacity duration-280";
  return (
    <>
      <SlidingThumb at={at} duration={0.28} radius={26} className="relative">
        <span className="absolute -inset-x-2 -bottom-4 top-3 rounded-full bg-[#7fb465] opacity-60 blur-md" />
        <span
          className={`absolute -inset-x-2 -bottom-4 top-3 rounded-full bg-[#eeb04a] blur-md ${fade} ${
            warm ? "opacity-90" : "opacity-0"
          }`}
        />
      </SlidingThumb>
      <SlidingThumb at={at} duration={0.28} radius={26} className="relative -my-1 overflow-hidden bg-light-primary">
        <span
          className={`absolute inset-0 bg-[linear-gradient(180deg,#f8dc9a,#edb857)] ${fade} ${
            warm ? "opacity-100" : "opacity-0"
          }`}
        />
        <span className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(180deg,rgba(255,255,255,0.22),rgba(255,255,255,0)_55%)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.45),inset_0_-6px_10px_rgba(255,255,255,0.1)]" />
      </SlidingThumb>
    </>
  );
}
