"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "@/context/AppContext";
import { LANDING_PREVIEW_EVENTS, LANDING_TREES } from "@/data/landing";
import { CAREER_TREES, DIMENSION_ORDER } from "@/data/trees";
import { EASE_TREE, EASE_UI } from "@/lib/motion";
import { Reveal } from "@/components/motion/Reveal";
import { StartTestLink } from "@/components/landing/StartTestLink";
import { Icon } from "@/components/ui/Icon";
import type { ChoiceLetter, DimensionCode } from "@/types/legit";

type Picks = (ChoiceLetter | undefined)[];

const EMPTY_PICKS: Picks = LANDING_PREVIEW_EVENTS.map(() => undefined);

/** Scores all 16 trees against the dimensions behind the student's picks. */
function computePreviewTree(picks: Picks) {
  const hits = new Map<DimensionCode, number>();
  picks.forEach((letter, idx) => {
    const option = LANDING_PREVIEW_EVENTS[idx].options.find((o) => o.letter === letter);
    option?.dims.forEach((d) => hits.set(d, (hits.get(d) ?? 0) + 1));
  });

  let bestTree = CAREER_TREES[0];
  let bestScore = -1;
  for (const tree of CAREER_TREES) {
    let dot = 0;
    let max = 0;
    DIMENSION_ORDER.forEach((dim, i) => {
      const weight = hits.get(dim) ?? 0;
      dot += weight * tree.vector[i];
      max += weight * 5;
    });
    const score = max > 0 ? dot / max : 0;
    if (score > bestScore) {
      bestScore = score;
      bestTree = tree;
    }
  }

  return {
    tree: bestTree,
  };
}

const LEAF_PATHS = [
  "M122 80C106 72 94 74 88 84C98 90 112 88 122 80Z",
  "M124 78C110 62 104 48 112 40C122 48 126 62 124 78Z",
  "M124 56C112 42 114 28 124 24C132 32 132 46 124 56Z",
  "M128 60C140 48 150 48 156 58C146 66 136 66 128 60Z",
  "M164 46C150 34 148 20 158 14C168 22 170 36 164 46Z",
  "M180 48C176 30 180 16 190 12C196 24 192 38 180 48Z",
  "M198 46C206 30 218 24 224 32C218 42 208 48 198 46Z",
  "M174 68C158 58 148 60 144 70C156 76 166 74 174 68Z",
  "M188 68C202 58 214 58 220 68C208 76 198 76 188 68Z",
  "M238 74C254 66 266 68 272 78C262 84 248 82 238 74Z",
  "M240 58C244 40 256 32 264 38C260 50 250 58 240 58Z",
  "M232 62C222 46 222 34 232 28C240 38 240 50 232 62Z",
];

/** One continuous tree: sprout, then trunk, then leaves, each kept as the next grows. */
function GrowthTree({ stage, label }: { stage: number; label: string }) {
  const grow = { duration: 0.36, ease: EASE_TREE };
  return (
    <svg viewBox="0 0 360 280" fill="none" role="img" aria-label={label} className="h-64 w-full max-w-sm">
      <defs>
        <linearGradient id="wc-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D5C8B4" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#D5C8B4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="wc-bark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9B393" />
          <stop offset="55%" stopColor="#E4D5BE" />
          <stop offset="100%" stopColor="#B09572" />
        </linearGradient>
        <linearGradient id="wc-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9BB894" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#5E8354" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="wc-blossom" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2D184" />
          <stop offset="100%" stopColor="#D69E3E" />
        </linearGradient>
      </defs>

      <path d="M56 204C120 198 240 198 304 204V226C240 232 120 232 56 226Z" fill="url(#wc-soil)" />
      <path d="M62 204C132 200 228 200 298 204" stroke="#3D3A34" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M98 210C140 208 216 208 262 210" stroke="#726B5F" strokeWidth="0.9" strokeLinecap="round" strokeDasharray="6 4" />

      {/* 1. Tunas */}
      <motion.g
        initial={false}
        animate={{ opacity: stage >= 1 ? 1 : 0.35, scale: stage >= 1 ? 1 : 0.92 }}
        transition={grow}
        style={{ transformBox: "view-box", transformOrigin: "180px 204px" }}
      >
        <path d="M180 204C178 218 168 232 152 246M180 204C184 218 196 232 214 244" stroke="#4A3D31" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M180 204C180 222 182 242 180 260" stroke="#4A3D31" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M168 224C156 228 144 228 134 234M192 222C204 226 214 226 224 232" stroke="#5C4E40" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M178 238C170 246 164 254 158 262M184 236C192 244 198 252 204 258" stroke="#6E5F4F" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M172 204C170 194 175 188 180 188C185 188 190 194 188 204Z" fill="#C9B393" stroke="#3D3A34" strokeWidth="1.3" />
        <path d="M180 194C180 182 180 174 180 166" stroke="#3B5234" strokeWidth="2" strokeLinecap="round" />
        <path d="M180 174C168 166 156 166 152 174C160 178 170 178 180 174ZM180 170C192 162 204 162 208 170C200 174 190 174 180 170Z" fill="url(#wc-leaf)" stroke="#2F3B2B" strokeWidth="1.2" />
      </motion.g>

      {/* 2. Batang */}
      <motion.g
        initial={false}
        animate={{ opacity: stage >= 2 ? 1 : 0, scaleY: stage >= 2 ? 1 : 0.35 }}
        transition={grow}
        style={{ transformBox: "view-box", transformOrigin: "180px 204px" }}
      >
        <path
          d="M171 204C174 176 175 148 174 126C162 110 144 96 122 82L126 78C146 90 162 102 175 116C176 96 177 78 176 60H184C183 78 184 96 185 116C198 100 216 88 236 74L240 78C220 94 202 108 187 128C185 150 186 176 189 204Z"
          fill="url(#wc-bark)"
          stroke="#3D3A34"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M150 98C138 82 130 68 124 56M180 86C172 70 166 56 164 44M182 82C190 66 196 54 200 44M210 96C222 82 232 68 242 58" stroke="#3D3A34" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M177 188V162M183 182V150M179 144V128" stroke="#5C4E40" strokeWidth="0.9" strokeLinecap="round" />
      </motion.g>

      {/* 3. Daun */}
      <motion.g
        initial={false}
        animate={{ opacity: stage >= 3 ? 1 : 0, scale: stage >= 3 ? 1 : 0.7 }}
        transition={grow}
        style={{ transformBox: "view-box", transformOrigin: "180px 90px" }}
      >
        {LEAF_PATHS.map((d) => (
          <path key={d} d={d} fill="url(#wc-leaf)" stroke="#2F3B2B" strokeWidth="1.2" />
        ))}
        <path d="M94 82L118 80M114 44L124 74M160 18L164 42M188 18L180 44M266 76L242 74M260 40L242 56" stroke="#2F3B2B" strokeWidth="0.8" strokeLinecap="round" />
        {[
          [144, 44, 4.5],
          [176, 30, 5],
          [212, 48, 4.5],
          [250, 64, 4],
        ].map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} fill="url(#wc-blossom)" stroke="#3D3A34" />
        ))}
      </motion.g>
    </svg>
  );
}

const STAGES = [
  {
    badge: { id: "Tahap: Siap Tumbuh", en: "Stage: Ready to Grow" },
    caption: {
      id: "Jawab pertanyaan ke-1 untuk menumbuhkan Tunas pertamamu.",
      en: "Answer question 1 to grow your first sprout.",
    },
  },
  {
    badge: { id: "Tahap 1: Tunas", en: "Stage 1: Sprout" },
    caption: {
      id: "Tunas berakar! Klik Berikutnya untuk menumbuhkan Batang di atasnya.",
      en: "Your sprout has rooted! Click Next to grow the trunk.",
    },
  },
  {
    badge: { id: "Tahap 2: Tunas + Batang", en: "Stage 2: Sprout + Trunk" },
    caption: {
      id: "Batang tumbuh menyatu dengan Tunas! Klik Berikutnya untuk menumbuhkan Daun.",
      en: "The trunk has joined your sprout! Click Next to grow the leaves.",
    },
  },
  {
    badge: { id: "Tahap 3: Pohon Utuh", en: "Stage 3: Full Tree" },
    caption: {
      id: "Tunas, Batang, dan Daun menyatu utuh! Klik Lihat Hasil untuk melihat kecocokanmu.",
      en: "Sprout, trunk, and leaves are complete! Click See Result for your match.",
    },
  },
];

const STAGE_PILLS = [
  { icon: "spa" as const, label: { id: "1. Tunas", en: "1. Sprout" } },
  { icon: "park" as const, label: { id: "2. Batang", en: "2. Trunk" } },
  { icon: "forest" as const, label: { id: "3. Daun", en: "3. Leaves" } },
];

export function ScenarioPreviewSection() {
  const { locale } = useApp();
  const isId = locale === "id";
  const total = LANDING_PREVIEW_EVENTS.length;

  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Picks>(EMPTY_PICKS);

  const done = step >= total;
  const event = done ? null : LANDING_PREVIEW_EVENTS[step];
  const selected = done ? undefined : picks[step];
  const stage = done ? 3 : step + (selected ? 1 : 0);

  const result = useMemo(() => computePreviewTree(picks), [picks]);
  const resultRole = isId
    ? (LANDING_TREES.find((t) => t.id === result.tree.id)?.role ?? result.tree.profession.id)
    : result.tree.profession.en;

  const handleSelect = (letter: ChoiceLetter) =>
    setPicks((prev) => prev.map((p, i) => (i === step ? letter : p)));

  // On phones the next card can start above the screen: bring its top back into view
  const cardRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    const card = cardRef.current;
    if (!card || card.getBoundingClientRect().top >= 72) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
  }, [step]);

  const handleReset = () => {
    setStep(0);
    setPicks(EMPTY_PICKS);
  };

  const cardClass =
    "flex h-full flex-col justify-between rounded-xl border border-light-outline-variant bg-light-surface p-6 shadow-md md:p-8 lg:col-span-6";

  return (
    <section
      id="pratinjau"
      className="scroll-mt-16 bg-light-background py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto mb-12 flex max-w-2xl flex-col gap-3 text-center">
          <h2 className="font-display text-display-md-mobile text-light-on-surface text-balance lg:text-display-md">
            {isId ? "Cicipi dulu tiga skenarionya" : "Get a taste with three scenarios"}
          </h2>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {isId
              ? "Pilih yang paling mirip denganmu, tidak ada jawaban salah. Arah awalmu langsung terlihat di akhir."
              : "Pick what feels most like you; there are no wrong answers. You'll see your early direction right after."}
          </p>
        </Reveal>

        <Reveal from="scale" className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left: scenario card */}
          <div ref={cardRef} className={`${cardClass} scroll-mt-20 gap-6`}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" aria-hidden="true">
                {LANDING_PREVIEW_EVENTS.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full ${i === step ? "w-8" : "w-2"} ${
                      i <= step ? "bg-light-primary" : "bg-light-outline-variant"
                    }`}
                  />
                ))}
              </div>
              <span className="rounded-full bg-light-surface-variant px-3 py-1 font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                {done
                  ? `${isId ? "Selesai" : "Done"} · ${total}/${total}`
                  : `${isId ? "Skenario" : "Scenario"} · ${step + 1}/${total}`}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, transform: "translateX(16px)" }}
                animate={{ opacity: 1, transform: "translateX(0px)" }}
                exit={{ opacity: 0, transform: "translateX(-16px)" }}
                transition={{ duration: 0.16, ease: EASE_UI }}
                className="flex flex-1 flex-col justify-between gap-6"
              >
                {event ? (
                  <>
                    <p className="text-body-lg text-light-on-surface text-pretty">
                      {event.prompt[locale]}
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {event.options.map((opt) => {
                        const active = selected === opt.letter;
                        return (
                          <button
                            key={opt.letter}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleSelect(opt.letter)}
                            className={`flex cursor-pointer flex-col gap-1.5 rounded-md border p-4 text-left transition-colors duration-120 hover:border-light-primary hover:bg-light-surface-variant ${
                              active
                                ? "border-light-primary bg-light-surface-variant"
                                : "border-light-outline-variant bg-light-surface"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-light-surface-container font-mono text-mono-md text-light-on-surface">
                                {opt.letter}
                              </span>
                              <span className="text-title-md text-light-on-surface">
                                {opt.title[locale]}
                              </span>
                            </span>
                            <span className="pl-10 text-body-sm text-light-on-surface-variant">
                              {opt.text[locale]}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-light-outline-variant pt-4">
                      <p aria-live="polite" className="text-body-sm text-light-on-surface-variant">
                        {selected
                          ? isId
                            ? "Pilihan tercatat — amati pertumbuhan pohonmu!"
                            : "Choice saved — watch your tree grow!"
                          : isId
                            ? "Pilih salah satu respons di atas."
                            : "Pick one of the responses above."}
                      </p>
                      <button
                        type="button"
                        disabled={!selected}
                        onClick={() => setStep((s) => s + 1)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-light-primary px-5 py-2.5 text-label-lg text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:bg-light-surface-container-high disabled:text-light-on-surface-variant"
                      >
                        {step === total - 1
                          ? isId
                            ? "Lihat Hasil"
                            : "See Result"
                          : isId
                            ? "Berikutnya"
                            : "Next"}
                        <Icon name="arrow_forward" size={14} />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-3">
                      <span className="w-fit rounded-full bg-light-tertiary-container px-3 py-1 text-label-lg text-light-on-tertiary-container">
                        {isId ? "Arah awal dari 3 jawaban" : "Early direction from 3 answers"}
                      </span>
                      <h3 className="font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
                        {result.tree.treeName[locale]} — {resultRole}
                      </h3>
                      <p className="text-body-md text-light-on-surface-variant">
                        {result.tree.meaning[locale]}
                      </p>
                      <p className="text-body-sm text-light-on-surface-variant">
                        {isId
                          ? "Tes lengkap membandingkan 45 jawabanmu dengan 16 profesi dan menunjukkan seberapa dekat masing-masing."
                          : "The full test compares all 45 answers with 16 professions and shows how close each one is."}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-light-outline-variant pt-4">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 text-label-lg text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low"
                      >
                        <Icon name="refresh" size={14} />
                        {isId ? "Ulangi" : "Start Over"}
                      </button>
                      <StartTestLink className="max-sm:order-first max-sm:w-full">
                        {isId ? "Lanjut 45 skenario, gratis" : "Continue to all 45, free"}
                      </StartTestLink>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: growing tree */}
          <div className={`${cardClass} gap-5`}>
            <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/tunas-avatar-small.webp"
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-full border border-light-outline-variant bg-tunas-cream object-cover"
                />
                <div>
                  <h3 className="text-title-md text-light-on-surface">
                    {isId ? "Pertumbuhan Pohon" : "Tree Growth"}
                  </h3>
                  <p className="font-mono text-label-sm text-light-on-surface-variant">
                    {isId ? "TUNAS · BATANG · DAUN" : "SPROUT · TRUNK · LEAVES"}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-light-surface-container px-3 py-1 text-label-sm text-light-on-surface-variant">
                {STAGES[stage].badge[locale]}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {STAGE_PILLS.map((pill, i) => {
                const reached = stage > i;
                return (
                  <div
                    key={pill.label.id}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-label-sm transition-colors duration-120 ${
                      reached
                        ? "border-light-primary bg-light-primary text-light-on-primary"
                        : "border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant"
                    }`}
                  >
                    <Icon name={pill.icon} size={14} />
                    {pill.label[locale]}
                  </div>
                );
              })}
            </div>

            <div className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-light-outline-variant bg-tunas-cream p-4">
              <GrowthTree stage={stage} label={STAGES[stage].badge[locale]} />
              <p className="text-center text-body-sm text-light-on-surface-variant">
                {done
                  ? isId
                    ? `Pohon awalmu mengarah ke ${result.tree.treeName.id}.`
                    : `Your early tree points to ${result.tree.treeName.en}.`
                  : STAGES[stage].caption[locale]}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
