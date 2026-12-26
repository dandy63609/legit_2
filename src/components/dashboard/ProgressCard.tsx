import React from "react";
import Link from "next/link";
import { Meter, REPORT_CARD } from "@/components/report/ReportCards";
import { Icon } from "@/components/ui/Icon";
import { SEASON_LABELS, TOTAL_EVENTS } from "@/data/questions";
import type { Locale, QuizDraft, SeasonNumber } from "@/types/legit";

const SEASONS: SeasonNumber[] = [1, 2, 3];
const PER_SEASON = TOTAL_EVENTS / SEASONS.length;

/** Takes the report's place until the student has finished the 45 scenarios. */
export function ProgressCard({ draft, locale }: { draft: QuizDraft | null; locale: Locale }) {
  const isId = locale === "id";
  const answered = Object.keys(draft?.answers ?? {}).map(Number);

  return (
    <article className={`grid overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] ${REPORT_CARD}`}>
      <div className="flex flex-col items-start justify-center gap-3 bg-light-primary p-6 text-light-on-primary sm:p-8">
        <p className="font-mono text-display-lg-mobile tabular-nums sm:text-display-md">
          {answered.length}/{TOTAL_EVENTS}
        </p>
        <h2 className="font-display text-headline-md">
          {answered.length > 0
            ? isId
              ? "Pohonmu sedang tumbuh"
              : "Your tree is growing"
            : isId
              ? "Tanam benihmu dulu"
              : "Plant your seed first"}
        </h2>
        <p className="text-body-md text-light-on-primary/90">
          {isId
            ? "Selesaikan semua skenario untuk membuka laporanmu. Sekitar 12 menit, gratis."
            : "Finish every scenario to open your report. About 12 minutes, free."}
        </p>
        <Link
          href="/quiz?resume=1"
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-tunas-cream px-6 py-3 text-label-lg text-light-primary transition-[scale,background-color] duration-120 hover:bg-white active:scale-[0.97]"
        >
          {answered.length > 0
            ? isId
              ? "Lanjutkan skenario"
              : "Continue scenarios"
            : isId
              ? "Mulai 45 skenario"
              : "Start the 45 scenarios"}
          <Icon name="arrow_forward" size={16} />
        </Link>
      </div>
      <ul className="flex flex-col justify-center gap-6 p-6 sm:p-8">
        {SEASONS.map((season) => {
          const start = (season - 1) * PER_SEASON;
          const count = answered.filter((i) => i >= start && i < start + PER_SEASON).length;
          return (
            <li key={season} className="flex flex-col gap-2">
              <p className="flex items-baseline justify-between text-body-md text-light-on-surface">
                {SEASON_LABELS[season][locale]}
                <span className="font-mono text-mono-md tabular-nums">
                  {count}/{PER_SEASON}
                </span>
              </p>
              <Meter value={count / PER_SEASON} />
            </li>
          );
        })}
      </ul>
    </article>
  );
}
