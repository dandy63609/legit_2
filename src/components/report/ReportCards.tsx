"use client";

import React from "react";
import { motion } from "motion/react";
import { CountUp } from "@/components/motion/Reveal";
import { DIMENSION_LABELS } from "@/data/trees";
import { EASE_TREE } from "@/lib/motion";
import { topThree } from "@/lib/topThree";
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

/** How close a profession is, in words. The styling is the same for every label on purpose. */
export function ClosenessTag({ label }: { label: string }) {
  return (
    <span className="inline-flex w-fit shrink-0 whitespace-nowrap rounded-full bg-light-surface-variant px-2.5 py-0.5 text-label-sm text-light-primary">
      {label}
    </span>
  );
}

/** Headline of a report: the three closest professions as equals. */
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

  return (
    <article className={`grid overflow-hidden lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)] ${REPORT_CARD}`}>
      <div className="flex flex-col items-start justify-center gap-2 bg-light-primary p-6 text-light-on-primary sm:p-8">
        <h3 className="font-display text-display-md-mobile text-balance sm:text-headline-lg">
          {isId ? "Tiga profesi terdekat" : "Three closest professions"}
        </h3>
        <p className="text-body-md text-light-on-primary/90">
          {isId ? "Ketiganya setara, tanpa peringkat." : "All three are equals, with no ranking."}
        </p>
        {action}
      </div>

      <ul className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
        {topThree(result).map(({ tree, closeness }) => (
          <li
            key={tree.id}
            className="flex items-center gap-4 rounded-md border border-light-outline-variant bg-light-surface-container-low p-4 sm:flex-col sm:items-start"
          >
            <img
              src={`/images/tree_${tree.id}-wheel.webp`}
              alt=""
              className="h-20 w-20 shrink-0 rounded-full bg-white object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant">{tree.treeName[locale]}</span>
              <span className="text-label-lg text-light-on-surface">{tree.profession[locale]}</span>
              <span className="mt-auto pt-2">
                <ClosenessTag label={closeness[locale]} />
              </span>
            </div>
          </li>
        ))}
      </ul>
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
