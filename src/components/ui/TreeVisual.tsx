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
  const src = TREE_IMAGE_MAP[treeId] ?? "/images/tree_jati.jpg";

  if (variant === "medallion") {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-full border border-light-outline-variant/80 bg-white shadow-[0_12px_32px_-8px_rgba(30,27,22,0.08)] ${sizeClass} ${className}`}
      >
        <img
          src={src}
          alt={alt}
          className="h-[88%] w-[88%] object-contain mix-blend-multiply"
        />
      </div>
    );
  }

  if (variant === "thumb") {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-light-outline-variant bg-tunas-cream/55 ${sizeClass} ${className}`}
      >
        <img
          src={src}
          alt={alt}
          className="h-[92%] w-[92%] object-contain mix-blend-multiply"
        />
      </div>
    );
  }

  // Feathered soft circular tree directly on clean white canvas (Landing Section 3)
  return (
    <div
      className={`relative flex items-center justify-center rounded-full ${sizeClass} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className="tree-radial-mask h-full w-full rounded-full object-cover mix-blend-multiply"
      />
    </div>
  );
}
