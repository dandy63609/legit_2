"use client";

import React from "react";
import { motion } from "motion/react";
import { CountUp } from "@/components/motion/Reveal";
import { DIMENSION_LABELS, TREE_MAP } from "@/data/trees";
import { EASE_TREE } from "@/lib/motion";
import type { Locale, QuizResult } from "@/types/legit";

export const REPORT_CARD =
  "rounded-xl border border-light-outline-variant bg-light-surface shadow-[var(--shadow-botanical)]";

/**
 * Fills to `value` (0 to 1) when it scrolls into view. The track is what gets watched:
 * an empty fill has no width, so the browser may never count it as visible.
 */
export function Meter({ value, className = "bg-light-primary" }: { value: number; className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      initial="empty"
      whileInView="full"
      viewport={{ once: true, margin: "0px 200px -12% 200px" }}
      className="h-2 overflow-hidden rounded-full bg-light-surface-container-high"
    >
      <motion.div
        className={`h-full origin-left rounded-full ${className}`}
        variants={{
          empty: { transform: "scaleX(0)" },
          full: { transform: `scaleX(${Math.max(0, Math.min(value, 1))})` },
        }}
        transition={{ duration: 0.9, ease: EASE_TREE }}
      />
    </motion.div>
  );
}

/** Headline of a report: the closest tree on the left, the three closest professions on the right. */
export function MatchCard({
  result,
  locale,
  action,
}: {
  result: QuizResult;
  locale: Locale;
  action?: React.ReactNode;
}) {
  const isId = locale === "id";
  const tree = TREE_MAP[result.primaryTreeId];

  return (
    <article className={`grid overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] ${REPORT_CARD}`}>
      <div className="flex items-center justify-between gap-4 bg-light-primary p-6 text-light-on-primary sm:p-8">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="text-label-sm text-tunas-cream">
            {isId ? "Pohon yang paling dekat" : "Closest tree"}
          </p>
          <h3 className="font-display text-display-md-mobile sm:text-headline-lg">{tree.treeName[locale]}</h3>
          <p className="text-body-md text-light-on-primary/90">{tree.profession[locale]}</p>
          {action}
        </div>
        <img
          src={`/images/tree_${tree.id}-wheel.webp`}
          alt=""
          className="h-24 w-24 shrink-0 rounded-full border-4 border-tunas-cream/30 bg-white object-cover sm:h-32 sm:w-32"
        />
      </div>

      <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
        <p className="text-label-lg text-light-on-surface">
          {isId ? "Tiga profesi terdekat" : "Your three closest professions"}
        </p>
        <ol className="grid gap-3 sm:grid-cols-3">
          {result.ranking.slice(0, 3).map((entry, i) => {
            const match = TREE_MAP[entry.treeId];
            return (
              <li
                key={entry.treeId}
                className="flex flex-col justify-between gap-3 rounded-md border border-light-outline-variant bg-light-surface-container-low p-4"
              >
                <p className="flex flex-col text-label-lg text-light-on-surface">
                  <span className="text-label-sm text-light-on-surface-variant">
                    {i + 1}. {match.treeName[locale]}
                  </span>
                  {match.profession[locale]}
                </p>
                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-title-lg text-light-primary tabular-nums">
                    <CountUp value={entry.percentage} />%
                  </span>
                  <Meter value={entry.percentage / 100} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </article>
  );
}

/** The strongest of the 12 work dimensions, on their 1 to 5 scale. */
export function StrengthsCard({ result, locale }: { result: QuizResult; locale: Locale }) {
  const isId = locale === "id";
  const top = [...result.dimensionScores].sort((a, b) => b.score - a.score).slice(0, 5);

  return (
    <article className={`flex flex-col gap-5 p-6 sm:p-7 ${REPORT_CARD}`}>
      <div>
        <h3 className="text-title-lg text-light-on-surface">
          {isId ? "Kecenderungan terkuat" : "Strongest tendencies"}
        </h3>
        <p className="text-body-sm text-light-on-surface-variant">
          {isId ? "5 dari 12 dimensi kerja hukum, skala 1–5" : "5 of 12 legal work dimensions, scale 1–5"}
        </p>
      </div>
      <ul className="flex flex-col gap-4">
        {top.map((d) => (
          <li key={d.code} className="flex flex-col gap-1.5">
            <p className="flex items-baseline justify-between gap-3 text-body-md text-light-on-surface">
              {DIMENSION_LABELS[d.code][locale]}
              <span className="font-mono text-mono-md tabular-nums">
                <CountUp value={d.score} decimals={1} />
              </span>
            </p>
            <Meter value={d.score / 5} className="bg-tunas-leaf" />
          </li>
        ))}
      </ul>
    </article>
  );
}
