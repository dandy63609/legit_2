import React from "react";
import { LEAF_PATHS, SIDE_ROOTS, TRUNK_OUTLINE, TWIGS } from "@/lib/treeSketch";

const INK = "#3D3A34";
const TO_TRUNK = "M62 204C100 201 140 201 171 204";
/** Along the soil, then down the main root */
const ROOT_LINE = `${TO_TRUNK}C177 205 180 208 180 216C180 230 182 244 180 260`;
/** Along the soil, up and around the trunk, and on */
const TRUNK_LINE = `${TO_TRUNK}${TRUNK_OUTLINE}C220 201 260 201 298 204`;

/** Closer in while there are only roots */
const VIEW = { 1: "84 156 192 110", 2: "50 36 260 232", 3: "50 6 260 262" };

const START_MS = 180;
const after = (ms: number, more?: Record<string, string>) =>
  ({ "--delay": `${START_MS + ms}ms`, ...more }) as React.CSSProperties;

/** The line, with the glowing dot that draws it */
function DrawnLine({ d }: { d: string }) {
  return (
    <>
      <path d={d} pathLength={1} className="legit-sketch-line" style={after(0)} stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <g className="legit-sketch-dot" style={{ ...after(0), offsetPath: `path("${d}")` }}>
        <circle r="16" fill="url(#season-glow)" />
        <circle r="4.5" fill="#FFF6DD" stroke="#E0A33A" strokeWidth="1.5" />
      </g>
    </>
  );
}

/** The student's tree after each finished season: roots, then trunk, then leaves. */
export function SeasonTree({ season, className }: { season: 1 | 2 | 3; className?: string }) {
  return (
    <svg viewBox={VIEW[season]} fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="season-glow">
          <stop stopColor="#F2B84B" stopOpacity="0.85" />
          <stop offset="1" stopColor="#F2B84B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="season-bark" x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#C9B393" />
          <stop offset="0.55" stopColor="#E4D5BE" />
          <stop offset="1" stopColor="#B09572" />
        </linearGradient>
        <linearGradient id="season-leaf" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#9BB894" />
          <stop offset="1" stopColor="#5E8354" />
        </linearGradient>
      </defs>

      <path d="M62 204C132 200 228 200 298 204" stroke="#D5C8B4" strokeWidth="2" strokeLinecap="round" />

      {/* Roots */}
      {SIDE_ROOTS.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          className={season === 1 ? "legit-sketch-line" : undefined}
          style={season === 1 ? after(620 + i * 60, { "--for": "480ms" }) : undefined}
          stroke="#5C4E40"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}
      {season === 1 ? (
        <>
          <DrawnLine d={ROOT_LINE} />
          <path
            d="M180 203C220 201 260 201 298 204"
            pathLength={1}
            className="legit-sketch-line"
            style={after(620, { "--for": "480ms" })}
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g className="legit-sketch-pop" style={after(980)}>
            <path d="M180 204C180 186 180 178 180 166" stroke="#3B5234" strokeWidth="2.4" strokeLinecap="round" />
            <path
              d="M180 174C168 166 156 166 152 174C160 178 170 178 180 174ZM180 170C192 162 204 162 208 170C200 174 190 174 180 170Z"
              fill="url(#season-leaf)"
              stroke="#2F3B2B"
              strokeWidth="1.2"
            />
          </g>
        </>
      ) : (
        <path d="M180 204C180 222 182 242 180 260" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      )}

      {/* Trunk */}
      {season >= 2 && (
        <path
          d={`M171 204${TRUNK_OUTLINE}Z`}
          fill="url(#season-bark)"
          stroke={season === 3 ? INK : undefined}
          strokeWidth="1.6"
          className={season === 2 ? "legit-sketch-fill" : undefined}
          style={after(760)}
        />
      )}
      {season === 2 && <DrawnLine d={TRUNK_LINE} />}
      {season >= 2 &&
        TWIGS.split(/(?=M)/).map((d, i) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            className={season === 2 ? "legit-sketch-line" : undefined}
            style={season === 2 ? after(900 + i * 60, { "--for": "360ms" }) : undefined}
            stroke={INK}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        ))}

      {/* Leaves */}
      {season === 3 &&
        LEAF_PATHS.map((d, i) => (
          <path
            key={d}
            d={d}
            className="legit-sketch-pop"
            style={after(i * 45, { "--origin": "50% 50%" })}
            fill="url(#season-leaf)"
            stroke="#2F3B2B"
            strokeWidth="1.2"
          />
        ))}
    </svg>
  );
}
