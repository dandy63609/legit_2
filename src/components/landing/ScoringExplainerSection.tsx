"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useApp } from "@/context/AppContext";
import { SAMPLE_RESULT } from "@/data/sampleResult";
import { DIMENSION_ORDER, TREE_MAP } from "@/data/trees";
import { ClosenessTag } from "@/components/report/ReportCards";
import { topThree } from "@/lib/topThree";
import type { BilingualText, CareerTreeProfile, DimensionCode, Locale } from "@/types/legit";

const STEPS: { title: BilingualText; body: BilingualText }[] = [
  {
    title: { id: "Jawabanmu dihitung", en: "Your answers are counted" },
    body: {
      id: "Satu jawaban masuk ke dua dari 12 dimensi kerja hukum, misalnya analisis dan advokasi. Kamu tidak melihatnya saat memilih, supaya jawabanmu tetap alami.",
      en: "Each answer counts toward two of 12 legal work dimensions, such as analysis and advocacy. You don't see them while choosing, so your answers stay natural.",
    },
  },
  {
    title: { id: "Hitungannya membentuk polamu", en: "The counts form your pattern" },
    body: {
      id: "Setelah 45 skenario, titik-titiknya tersambung menjadi satu bentuk: caramu cenderung bekerja.",
      en: "After 45 scenarios the points join into one shape: the way you tend to work.",
    },
  },
  {
    title: { id: "Polamu dibandingkan dengan 16 profesi", en: "Your pattern meets 16 professions" },
    body: {
      id: "Hijau adalah polamu, merah bata adalah profesinya. Tiga bentuk yang paling mirip menjadi hasilmu, tanpa peringkat.",
      en: "Green is your pattern, terracotta is the profession. The three most similar shapes become your result, with no ranking.",
    },
  },
];

/** One word per dimension, short enough to sit around the chart on a phone. */
const SHORT: Record<DimensionCode, BilingualText> = {
  ADV: { id: "Advokasi", en: "Advocacy" },
  ANL: { id: "Analisis", en: "Analysis" },
  DOK: { id: "Dokumen", en: "Documents" },
  KON: { id: "Konflik", en: "Conflict" },
  SOS: { id: "Sosial", en: "Social" },
  BIS: { id: "Bisnis", en: "Business" },
  STR: { id: "Institusi", en: "Institutions" },
  IMP: { id: "Imparsial", en: "Impartial" },
  INV: { id: "Investigasi", en: "Investigation" },
  GLO: { id: "Global", en: "Global" },
  TEK: { id: "Teknologi", en: "Technology" },
  ANG: { id: "Angka", en: "Numbers" },
};

const RADIUS = 128;
/** Position of a 1 to 5 score on its axis, measured from the centre of the chart. */
function point(index: number, score: number, radius = RADIUS) {
  const angle = (index / DIMENSION_ORDER.length) * 2 * Math.PI - Math.PI / 2;
  const r = radius * (0.12 + (0.88 * (score - 1)) / 4);
  // Rounded: servers and browsers differ in the last decimals of sin and cos
  const round = (n: number) => Math.round(n * 100) / 100;
  return { x: round(Math.cos(angle) * r), y: round(Math.sin(angle) * r) };
}
const outline = (scores: readonly number[]) =>
  `M${scores
    .map((s, i) => point(i, s))
    .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join("L")}Z`;

const STUDENT = DIMENSION_ORDER.map(
  (code) => SAMPLE_RESULT.dimensionScores.find((d) => d.code === code)!.score,
);
/** The least similar profession first, then the three closest, as equals. */
const LEAST_SIMILAR = SAMPLE_RESULT.ranking[SAMPLE_RESULT.ranking.length - 1];
const RIVALS: { tree: CareerTreeProfile; closeness: BilingualText | null }[] = [
  { tree: TREE_MAP[LEAST_SIMILAR.treeId], closeness: null },
  ...topThree(SAMPLE_RESULT),
];
const CLOSEST_NAMES = (locale: Locale) =>
  RIVALS.slice(1).map(({ tree }) => tree.profession[locale]).join(", ");

function Dot({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const start = 0.02 + index * 0.016;
  const end = start + 0.09;
  const { x, y } = point(index, STUDENT[index]);
  const cx = useTransform(progress, [start, end], [0, x]);
  const cy = useTransform(progress, [start, end], [0, y]);
  return <motion.circle r="5.5" style={{ x: cx, y: cy }} className="fill-light-primary" />;
}

export function ScoringExplainerSection() {
  const { locale } = useApp();
  const isId = locale === "id";
  const trackRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [rival, setRival] = useState(0);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const lineLength = useTransform(scrollYProgress, [0.3, 0.5], [0, 1]);
  const lineOpacity = useTransform(scrollYProgress, [0.3, 0.31], [0, 1]);
  const fillOpacity = useTransform(scrollYProgress, [0.44, 0.54], [0, 0.22]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setStep(p < 0.3 ? 0 : p < 0.55 ? 1 : 2);
    setRival(p < 0.66 ? 0 : p < 0.77 ? 1 : p < 0.88 ? 2 : 3);
  });

  const comparing = step === 2;
  const current = RIVALS[rival];

  return (
    <section id="cara-hitung" className="bg-light-background">
      <div ref={trackRef} className="relative h-[210vh]">
        <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden px-4 pb-6 pt-20 sm:px-6 short:pb-3 short:pt-[72px]">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-4 lg:grid-cols-2 lg:gap-16 short:gap-2">
            <div className="flex flex-col gap-4 lg:gap-8">
              <h2 className="font-display text-display-md-mobile text-light-on-surface text-balance lg:text-display-md short:text-headline-lg-mobile">
                {isId ? "Cara 45 jawabanmu dicocokkan dengan profesi" : "How your 45 answers are matched to professions"}
              </h2>
              {/* On phones only the current step shows; the grid keeps their heights equal */}
              <ol className="grid lg:gap-3">
                {STEPS.map((s, i) => {
                  const active = i === step;
                  return (
                    <li
                      key={s.title.id}
                      aria-current={active ? "step" : undefined}
                      className={`flex gap-4 transition-opacity duration-280 max-lg:col-start-1 max-lg:row-start-1 lg:rounded-lg lg:border-l-4 lg:py-3 lg:pl-5 ${
                        active
                          ? "opacity-100 lg:border-light-primary"
                          : "max-lg:opacity-0 lg:border-light-outline-variant lg:opacity-45"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-title-lg text-light-primary tabular-nums"
                      >
                        {i + 1}
                      </span>
                      <span className="flex flex-col gap-1">
                        <span className="text-title-md text-light-on-surface lg:text-title-lg">
                          {s.title[locale]}
                        </span>
                        <span className="text-body-sm text-light-on-surface-variant text-pretty lg:text-body-md">
                          {s.body[locale]}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="flex flex-col items-center gap-3">
              <svg
                viewBox="-208 -160 416 320"
                fill="none"
                role="img"
                aria-label={
                  isId
                    ? `Pola 12 dimensi dari contoh jawaban, dibandingkan dengan ${CLOSEST_NAMES("id")}`
                    : `The 12-dimension pattern of a sample answer set, compared with ${CLOSEST_NAMES("en")}`
                }
                className="h-auto max-h-[46svh] w-full max-w-[540px] lg:max-h-[64svh]"
              >
                {[1, 2 / 3, 1 / 3].map((ring) => (
                  <circle key={ring} r={RADIUS * ring} className="stroke-light-outline-variant" />
                ))}
                {DIMENSION_ORDER.map((code, i) => {
                  const tip = point(i, 5);
                  const label = point(i, 5, RADIUS + 14);
                  return (
                    <g key={code}>
                      <line x2={tip.x} y2={tip.y} className="stroke-light-outline-variant" />
                      <text
                        x={label.x}
                        y={label.y + 4}
                        textAnchor={Math.abs(label.x) < 12 ? "middle" : label.x > 0 ? "start" : "end"}
                        className="fill-light-on-surface-variant text-[12.5px] font-medium sm:text-[11px]"
                      >
                        {SHORT[code][locale]}
                      </text>
                    </g>
                  );
                })}

                {RIVALS.map((r, i) => (
                  <path
                    key={r.tree.id}
                    d={outline(r.tree.vector)}
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                    strokeLinejoin="round"
                    className={`fill-light-secondary/10 stroke-light-secondary transition-opacity duration-360 ${
                      comparing && i === rival ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}

                <motion.path d={outline(STUDENT)} style={{ fillOpacity }} className="fill-tunas-leaf" />
                <motion.path
                  d={outline(STUDENT)}
                  strokeWidth="3"
                  strokeLinejoin="round"
                  style={{ pathLength: lineLength, opacity: lineOpacity }}
                  className="stroke-light-primary"
                />
                {DIMENSION_ORDER.map((code, i) => (
                  <Dot key={code} index={i} progress={scrollYProgress} />
                ))}
              </svg>

              <div
                aria-hidden={!comparing}
                className={`flex w-full max-w-md items-center gap-4 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-3 shadow-[var(--shadow-botanical)] transition-[opacity,transform] duration-280 ease-out ${
                  comparing ? "opacity-100" : "translate-y-3 opacity-0"
                }`}
              >
                <img
                  key={current.tree.id}
                  src={`/images/tree_${current.tree.id}-wheel.webp`}
                  alt=""
                  className="legit-route-enter h-12 w-12 shrink-0 rounded-full object-cover"
                />
                <p className="flex min-w-0 flex-1 flex-col text-label-lg text-light-on-surface">
                  {current.tree.profession[locale]}
                  <span className="text-label-sm text-light-secondary">
                    {rival === 0
                      ? isId
                        ? "Bentuknya jauh berbeda"
                        : "A very different shape"
                      : isId
                        ? "Salah satu dari tiga yang paling mirip"
                        : "One of the three most similar"}
                  </span>
                </p>
                {current.closeness && <ClosenessTag label={current.closeness[locale]} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
