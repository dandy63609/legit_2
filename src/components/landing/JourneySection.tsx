"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useApp } from "@/context/AppContext";
import { NARRATIVE_EVENTS, TOTAL_EVENTS } from "@/data/questions";
import { SAMPLE_RESULT } from "@/data/sampleResult";
import { TREE_MAP } from "@/data/trees";
import { GrowingTree } from "@/components/landing/GrowingTree";
import { Icon, type IconName } from "@/components/ui/Icon";
import { EASE_TREE } from "@/lib/motion";
import type { BilingualText } from "@/types/legit";

/** Scenarios shown while scrolling: two from each season, answered as in the sample result. */
const STOPS = [3, 12, 18, 27, 33, 43];
const PER_SEASON = TOTAL_EVENTS / 3;
/** Share of the scroll spent on the scenarios; the rest shows the result. */
const SCENARIO_SHARE = 0.88;

const SEASONS: { icon: IconName; name: BilingualText; about: BilingualText }[] = [
  {
    icon: "spa",
    name: { id: "Akar", en: "Roots" },
    about: { id: "Semester awal", en: "First semesters" },
  },
  {
    icon: "park",
    name: { id: "Batang", en: "Trunk" },
    about: { id: "Lomba & magang", en: "Competitions & internships" },
  },
  {
    icon: "forest",
    name: { id: "Daun", en: "Leaves" },
    about: { id: "Menjelang lulus", en: "Before graduation" },
  },
];

/** Fills while the reader scrolls through its season. */
function SeasonMeter({ index, answered }: { index: number; answered: MotionValue<number> }) {
  const scaleX = useTransform(answered, [index / 3, (index + 1) / 3], [0, 1]);
  return (
    <span
      aria-hidden="true"
      className="block h-1 overflow-hidden rounded-full bg-current/20 short:max-sm:hidden"
    >
      <motion.span style={{ scaleX }} className="block h-full origin-left rounded-full bg-current" />
    </span>
  );
}

export function JourneySection() {
  const { locale } = useApp();
  const isId = locale === "id";
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [stop, setStop] = useState(0);
  const [picked, setPicked] = useState(false);
  const [forward, setForward] = useState(true);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  /** 0 to 1 over the 45 scenarios. */
  const answeredShare = useTransform(scrollYProgress, [0, SCENARIO_SHARE], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const answered = Math.min(TOTAL_EVENTS, Math.round((progress / SCENARIO_SHARE) * TOTAL_EVENTS));
    if (counterRef.current) counterRef.current.textContent = String(answered);
    const position = (progress / SCENARIO_SHARE) * STOPS.length;
    const next = answered >= TOTAL_EVENTS ? STOPS.length : Math.min(STOPS.length - 1, Math.floor(position));
    if (next !== stop) setForward(next > stop);
    setStop(next);
    // Each scenario is read first, then answered
    setPicked(position - next > 0.35);
  });

  const finished = stop === STOPS.length;
  const season = Math.min(2, Math.floor(stop / 2));
  const event = NARRATIVE_EVENTS[STOPS[Math.min(stop, STOPS.length - 1)]];
  const answer = SAMPLE_RESULT.rawAnswers[event.index];
  const tree = TREE_MAP[SAMPLE_RESULT.primaryTreeId];

  return (
    <section id="perjalanan" className="bg-light-primary text-light-on-primary">
      <div ref={trackRef} className="relative h-[380vh]">
        <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden px-4 pb-6 pt-20 sm:px-6 short:pb-3 short:pt-[76px]">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:gap-6 short:gap-3">
            <div className="flex items-end justify-between gap-4">
              <div className="flex max-w-4xl flex-col gap-2">
                <h2 className="font-display text-display-md-mobile text-balance lg:text-display-md short:text-headline-lg-mobile">
                  {isId
                    ? "Tiga musim kuliah, satu pohon yang tumbuh"
                    : "Three seasons of campus life, one growing tree"}
                </h2>
                <p className="hidden text-body-md text-light-on-primary/85 sm:block short:hidden">
                  {isId
                    ? "Sekitar 12 menit, dan bisa dilanjutkan kapan saja. Gulir untuk melihat jalannya."
                    : "About 12 minutes, and you can continue anytime. Scroll to see how it goes."}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-center gap-2">
                <GrowingTree progress={answeredShare} className="h-20 w-auto lg:hidden short:hidden" />
                <p className="rounded-md border border-white/20 bg-white/10 px-3 py-2 font-mono text-title-lg tabular-nums sm:px-4 sm:py-3 sm:text-headline-md short:py-1.5 short:text-title-md">
                  <span ref={counterRef}>0</span>/{TOTAL_EVENTS}
                </p>
              </div>
            </div>

            <div aria-hidden="true" className="relative h-2.5 overflow-hidden rounded-full bg-white/15">
              <motion.div
                style={{ scaleX: answeredShare }}
                className="h-full origin-left rounded-full bg-light-inverse-primary"
              />
            </div>

            <ol className="grid grid-cols-3 gap-2 sm:gap-4">
              {SEASONS.map((s, i) => {
                const active = !finished && i === season;
                const done = finished || i < season;
                return (
                  <li
                    key={s.name.id}
                    aria-current={active ? "step" : undefined}
                    className={`flex flex-col gap-2 rounded-lg border p-3 transition-colors duration-160 sm:p-5 short:gap-1 short:px-3 short:py-2 ${
                      active
                        ? "border-tunas-cream bg-tunas-cream text-light-on-surface"
                        : "border-white/20 bg-white/10"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <Icon name={s.icon} size={20} className={active ? "text-light-primary" : ""} />
                      <span className="text-label-sm">
                        {done
                          ? isId
                            ? "Selesai"
                            : "Done"
                          : active
                            ? isId
                              ? "Berjalan"
                              : "Now"
                            : isId
                              ? "Nanti"
                              : "Later"}
                      </span>
                    </span>
                    <span className="flex flex-col">
                      <span className="text-title-md sm:text-title-lg">{s.name[locale]}</span>
                      <span className="text-label-sm opacity-85 short:max-sm:hidden">
                        {i * PER_SEASON + 1}–{(i + 1) * PER_SEASON}
                        <span className="hidden sm:inline"> · {s.about[locale]}</span>
                      </span>
                    </span>
                    <SeasonMeter index={i} answered={answeredShare} />
                  </li>
                );
              })}
            </ol>

            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_200px]">
              <div className="flex min-h-[430px] flex-col justify-center overflow-hidden rounded-xl bg-light-surface p-5 text-light-on-surface sm:min-h-[310px] sm:p-7 short:min-h-0 short:p-4 short:sm:min-h-[290px] shorter:min-h-[260px]">
                <motion.div
                  key={stop}
                  initial={{ opacity: 0, transform: `translateY(${forward ? 28 : -28}px)` }}
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  transition={{ duration: 0.42, ease: EASE_TREE }}
                >
                  {finished ? (
                    <div className="flex flex-col items-center gap-3 text-center">
                      <img
                        src={`/images/tree_${tree.id}-wheel.webp`}
                        alt=""
                        className="h-28 w-28 rounded-full object-cover"
                      />
                      <p className="font-display text-headline-md">
                        {isId ? "Pohonmu sudah tumbuh" : "Your tree has grown"}
                      </p>
                      <p className="max-w-md text-body-md text-light-on-surface-variant">
                        {isId
                          ? `Di contoh ini hasilnya ${tree.treeName.id}, ${tree.profession.id.toLowerCase()}. Laporannya ada di bawah.`
                          : `In this example it's ${tree.treeName.en}, ${tree.profession.en.toLowerCase()}. The report is below.`}
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 lg:grid-cols-2 lg:gap-8 short:gap-3">
                      <div className="flex flex-col items-start gap-3">
                        <span className="rounded-full bg-light-surface-variant px-3 py-1 text-label-sm text-light-primary">
                          {isId ? "Skenario" : "Scenario"} {event.index + 1}
                        </span>
                        <p className="text-body-md sm:text-body-lg short:max-sm:text-body-sm">
                          {event.narrative[locale]}
                        </p>
                      </div>
                      <ul className="flex flex-col gap-2">
                        {event.options.map((option) => (
                          <li
                            key={option.letter}
                            className={`relative flex gap-3 rounded-md border border-light-outline-variant px-3 py-2 text-body-sm sm:text-body-md ${
                              option.letter === answer ? "" : "shorter:hidden"
                            }`}
                          >
                            {option.letter === answer && (
                              <span
                                aria-hidden="true"
                                className={`absolute -inset-px rounded-md border border-light-primary bg-light-surface-variant transition-[opacity,transform] duration-280 ease-out ${
                                  picked ? "opacity-100" : "scale-[0.98] opacity-0"
                                }`}
                              />
                            )}
                            <span className="relative font-mono text-light-primary">{option.letter}</span>
                            <span className="relative">{option.text[locale]}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              </div>
              <GrowingTree progress={answeredShare} className="hidden h-auto w-full lg:block" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
