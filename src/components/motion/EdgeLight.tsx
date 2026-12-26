import React from "react";

/**
 * A streak of light that runs once around a pill or circle, then goes out. With `loop` it keeps
 * going round, for as long as something is loading.
 * The parent needs `relative` and a height of `height` px.
 */
export function EdgeLight({
  height,
  delay = 0,
  loop = false,
}: {
  height: number;
  /** Milliseconds. */
  delay?: number;
  loop?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className="legit-edge-light"
      data-loop={loop || undefined}
      style={{ "--delay": `${delay}ms` } as React.CSSProperties}
    >
      <filter id="edge-light-soft" x="-20%" y="-60%" width="140%" height="220%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id="edge-light-near" x="-20%" y="-60%" width="140%" height="220%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
      <filter id="edge-light-core" x="-20%" y="-60%" width="140%" height="220%">
        <feGaussianBlur stdDeviation="0.5" />
      </filter>
      {["halo", "glow", "core"].map((layer) => (
        <rect key={layer} data-layer={layer} width="100%" height="100%" rx={height / 2} pathLength={100} />
      ))}
    </svg>
  );
}
