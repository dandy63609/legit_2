"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useApp } from "@/context/AppContext";
import { TOTAL_EVENTS } from "@/data/questions";
import { GrowingTree } from "@/components/landing/GrowingTree";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { BilingualText } from "@/types/legit";

const PER_SEASON = TOTAL_EVENTS / 3;
/** Share of the scroll in which the tree grows; the rest lets the finished tree stand. */
const GROWING_SHARE = 0.9;

const SEASONS: { icon: IconName; name: BilingualText; about: BilingualText }[] = [
  {
    icon: "spa",
    name: { id: "Akar", en: "Roots" },
    about: { id: "Dari ruang kelas sampai kamar kos", en: "From the classroom to your dorm" },
  },
  {
    icon: "park",
    name: { id: "Batang", en: "Trunk" },
    about: { id: "Lomba, magang, dan ruang sidang", en: "Competitions, internships, and court" },
  },
  {
    icon: "forest",
    name: { id: "Daun", en: "Leaves" },
    about: {
      id: "Tawaran kerja, beasiswa, dan kampung halaman",
      en: "Job offers, scholarships, and your hometown",
    },
  },
];

/** Fills while the reader scrolls through its season. */
function SeasonMeter({ index, grown }: { index: number; grown: MotionValue<number> }) {
  const scaleX = useTransform(grown, [index / 3, (index + 1) / 3], [0, 1]);
  return (
    <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-current/20">
      <motion.span
        style={{ scaleX }}
        className="block h-full origin-left rounded-full bg-current"
      />
    </span>
  );
}

export function JourneySection() {
  const { locale } = useApp();
  const isId = locale === "id";
  const trackRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const seasonsRef = useRef<HTMLOListElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [season, setSeason] = useState(0);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  /** 0 to 1 over the 45 scenarios. */
  const grown = useTransform(scrollYProgress, [0, GROWING_SHARE], [0, 1]);

  useMotionValueEvent(grown, "change", (value) => {
    if (counterRef.current)
      counterRef.current.textContent = String(Math.round(value * TOTAL_EVENTS));
    setSeason(Math.min(2, Math.floor(value * 3)));
  });

  return (
    <section id="perjalanan" className="bg-tunas-cream text-light-on-surface">
      <div ref={trackRef} className="relative h-[260vh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <GrowingTree progress={grown} aboveRef={titleRef} belowRef={seasonsRef} />

          <div className="pointer-events-none relative mx-auto flex h-full max-w-6xl flex-col justify-between px-4 pb-4 pt-20 sm:px-6 sm:pb-8 lg:pt-28 short:pb-3 short:pt-[72px]">
            <div
              ref={titleRef}
              className="flex items-start justify-between gap-4 lg:max-w-sm lg:flex-col lg:gap-6"
            >
              <div className="flex flex-col gap-2 lg:gap-4">
                <h2 className="font-display text-display-md-mobile text-balance lg:text-display-md short:text-headline-lg-mobile">
                  {isId
                    ? "45 skenario, dari hari pertama kuliah sampai tawaran kerja"
                    : "45 scenarios, from your first day to a job offer"}
                </h2>
                {/* All three captions share one cell, so the height never changes */}
                <div className="grid">
                  {SEASONS.map((s, i) => (
                    <p
                      key={s.name.id}
                      aria-hidden={i !== season}
                      className={`col-start-1 row-start-1 text-body-md text-light-on-surface-variant transition-opacity duration-280 lg:text-body-lg ${
                        i === season ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      {s.about[locale]}
                    </p>
                  ))}
                </div>
              </div>
              <p className="shrink-0 rounded-md bg-light-primary px-3 py-2 font-mono text-title-lg text-light-on-primary tabular-nums lg:px-4 lg:py-3 lg:text-headline-md short:py-1.5 short:text-title-md">
                <span ref={counterRef} className="inline-block min-w-[2ch] text-right">
                  0
                </span>
                /{TOTAL_EVENTS}
              </p>
            </div>

            <ol ref={seasonsRef} className="grid grid-cols-3 gap-2 sm:gap-4">
              {SEASONS.map((s, i) => {
                const active = i === season;
                return (
                  <li
                    key={s.name.id}
                    aria-current={active ? "step" : undefined}
                    className={`flex flex-col gap-2 rounded-lg border px-2.5 py-3 shadow-[var(--shadow-botanical)] transition-colors duration-160 sm:p-4 short:gap-1 short:py-2 ${
                      active
                        ? "border-light-primary bg-light-primary text-light-on-primary"
                        : "border-light-outline-variant bg-light-surface text-light-on-surface"
                    }`}
                  >
                    <span className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2">
                      <Icon name={s.icon} size={18} className="max-[340px]:hidden" />
                      <span className="text-title-md">{s.name[locale]}</span>
                      <span className="font-mono text-label-sm opacity-80 max-sm:w-full sm:ml-auto short:max-sm:hidden">
                        {i * PER_SEASON + 1}–{(i + 1) * PER_SEASON}
                      </span>
                    </span>
                    <span className={active ? "" : "text-light-primary"}>
                      <SeasonMeter index={i} grown={grown} />
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
