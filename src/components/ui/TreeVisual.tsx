import React from "react";
import { TREE_IMAGE_MAP } from "@/lib/treeImages";
import type { TreeId } from "@/types/legit";

interface TreeVisualProps {
  treeId: TreeId;
  alt: string;
  sizeClass?: string;
  variant?: "feathered" | "medallion" | "thumb";
  className?: string;
}

export function TreeVisual({
  treeId,
  alt,
  sizeClass = "h-64 w-64",
  variant = "feathered",
  className = "",
}: TreeVisualProps) {
  const src = TREE_IMAGE_MAP[treeId] ?? "/images/tree_jati.png";

  if (variant === "medallion") {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-full border border-light-outline-variant/80 bg-white p-3 shadow-[0_12px_32px_-8px_rgba(30,27,22,0.08)] ${sizeClass} ${className}`}
      >
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-contain drop-shadow-[0_6px_14px_rgba(30,27,22,0.06)]"
        />
      </div>
    );
  }

  if (variant === "thumb") {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-light-outline-variant bg-tunas-cream/55 p-1.5 ${sizeClass} ${className}`}
      >
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  // Transparent cutout tree seated cleanly inside a subtle circular botanical ring (Landing Section 3)
  return (
    <div
      className={`relative flex items-center justify-center rounded-full border border-light-outline-variant/55 bg-light-surface-container-low/55 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_16px_36px_-22px_rgba(30,27,22,0.14)] sm:p-6 ${sizeClass} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(30,27,22,0.08)]"
      />
    </div>
  );
}
