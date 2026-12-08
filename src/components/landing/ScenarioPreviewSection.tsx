"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "@/context/AppContext";
import { NARRATIVE_EVENTS, SEASON_LABELS } from "@/data/questions";
import {
  CAREER_TREES,
  DIMENSION_ORDER,
  PARENT_CLUSTER_LABELS,
} from "@/data/trees";
import { EASE_TREE, EASE_UI } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";
import { TreeVisual } from "@/components/ui/TreeVisual";
import type { ChoiceLetter, DimensionCode, TrackId } from "@/types/legit";

// Source 3 real PRD narrative scenarios: 1 from Musim 1 (Akar), 1 from Musim 2 (Batang), 1 from Musim 3 (Daun)
const PREVIEW_EVENTS = [
  NARRATIVE_EVENTS[0],  // Musim 1: Akar — "Gerbang fakultas"
  NARRATIVE_EVENTS[15], // Musim 2: Batang
  NARRATIVE_EVENTS[30], // Musim 3: Daun
] as const;

interface ArchetypeStyle {
  trunkColor: string;
  canopyPrimary: string;
  canopySecondary: string;
  accentColor: string;
  silhouetteNote: { id: string; en: string };
}

const CLUSTER_BOTANICAL_STYLE: Record<TrackId, ArchetypeStyle> = {
  advokat: {
    trunkColor: "#5A3D24",
    canopyPrimary: "#2D5A22",
    canopySecondary: "#4B7E3C",
    accentColor: "#B84A27",
    silhouetteNote: {
      id: "Batang jati kokoh & tajuk tegas menghadap tantangan",
      en: "Sturdy teak timber trunk & bold courtroom canopy",
    },
  },
  corporate: {
    trunkColor: "#63462D",
    canopyPrimary: "#26521A",
    canopySecondary: "#3F7A32",
    accentColor: "#C98A2C",
    silhouetteNote: {
      id: "Tajuk bertingkat rapi & berbuah emas bisnis",
      en: "Structured tiered crown with golden commercial accents",
    },
  },
  notaris: {
    trunkColor: "#4E3A2A",
    canopyPrimary: "#1E4B32",
    canopySecondary: "#3B6E52",
    accentColor: "#A1D48D",
    silhouetteNote: {
      id: "Siluet cemara runcing, presisi & teratur",
      en: "Precision coniferous spire with structured symmetry",
    },
  },
  jaksa_hakim: {
    trunkColor: "#54402C",
    canopyPrimary: "#335E28",
    canopySecondary: "#5A8A4B",
    accentColor: "#D9A441",
    silhouetteNote: {
      id: "Kanopi trembesi lebar, seimbang & menaungi",
      en: "Wide balanced umbrella canopy symbolizing impartial shade",
    },
  },
  akademisi: {
    trunkColor: "#614A34",
    canopyPrimary: "#3E6B30",
    canopySecondary: "#6B995C",
    accentColor: "#E3B254",
    silhouetteNote: {
      id: "Akar riset dalam & cabang menjulang penuh bunga ide",
      en: "Deep branching research roots & soaring sunlit crown",
    },
  },
};

function computePreviewTree(picks: (ChoiceLetter | undefined)[]) {
  const dimHits: Record<DimensionCode, number> = {
    ADV: 0,
    ANL: 0,
    DOK: 0,
    KON: 0,
    SOS: 0,
    BIS: 0,
    STR: 0,
    IMP: 0,
    INV: 0,
    GLO: 0,
    TEK: 0,
    ANG: 0,
  };

  let answered = 0;
  picks.forEach((letter, idx) => {
    if (!letter) return;
    const ev = PREVIEW_EVENTS[idx];
    const opt = ev?.options.find((o) => o.letter === letter);
    if (!opt) return;
    answered += 1;
    opt.dims.forEach((d) => {
      dimHits[d] += 1;
    });
  });

  if (answered === 0) {
    return {
      tree: CAREER_TREES[0],
      matchPct: 0,
      cluster: "akademisi" as TrackId,
    };
  }

  // Score all 16 PRD Career Trees by weighted alignment to chosen PRD dimensions
  let bestTree = CAREER_TREES[0];
  let bestScore = -Infinity;

  for (const candidate of CAREER_TREES) {
    let dot = 0;
    let maxPossible = 0;
    DIMENSION_ORDER.forEach((dim, i) => {
      const w = dimHits[dim];
      if (w > 0) {
        dot += w * candidate.vector[i];
        maxPossible += w * 5;
      }
    });
    const ratio = maxPossible > 0 ? dot / maxPossible : 0;
    if (ratio > bestScore) {
      bestScore = ratio;
      bestTree = candidate;
    }
  }

  const pct = Math.min(94, Math.max(66, Math.round(bestScore * 100)));
  return {
    tree: bestTree,
    matchPct: pct,
    cluster: bestTree.parentCluster,
  };
}

/** Distinct animated SVG tree silhouette that visually morphs per parent legal cluster & stage */
function DynamicClusterTreeSvg({
  cluster,
  stage,
  label,
}: {
  cluster: TrackId;
  stage: number;
  label: string;
}) {
  const st = CLUSTER_BOTANICAL_STYLE[cluster];

  return (
    <motion.svg
      key={`${cluster}-${stage}`}
      initial={{ scaleY: 0.84, scaleX: 0.94, opacity: 0.65 }}
      animate={{ scaleY: 1, scaleX: 1, opacity: 1 }}
      transition={{ duration: 0.36, ease: EASE_TREE }}
      style={{ transformOrigin: "bottom center" }}
      width="240"
      height="196"
      viewBox="0 0 240 196"
      aria-label={label}
    >
      {/* Soil horizon */}
      <path
        d="M28 152 Q120 144 212 152"
        fill="none"
        stroke="#5E584B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M46 159 Q120 153 194 159"
        fill="none"
        stroke="#9A9281"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {/* Roots — deeper & branching for Akademisi/Notaris, wider buttress for Advokat/Jaksa */}
      {cluster === "akademisi" ? (
        <path
          d="M120 150 C112 164, 96 172, 78 182 M120 150 C128 164, 144 172, 162 182 M120 150 L120 188 M104 166 L94 184 M136 166 L146 184"
          fill="none"
          stroke="#8D7B5F"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : cluster === "advokat" ? (
        <path
          d="M120 150 L96 174 M120 150 L144 174 M120 150 L120 182"
          fill="none"
          stroke="#7E6548"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M120 150 C114 164, 102 172, 92 178 M120 150 C126 164, 138 172, 148 178 M120 150 L120 182"
          fill="none"
          stroke="#9C8A6D"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}

      {/* Seed */}
      <ellipse
        cx="120"
        cy="151"
        rx="7.5"
        ry="5"
        fill="#D4C29E"
        stroke="#7D6B4E"
        strokeWidth="1.4"
      />

      {/* STAGE 0: Dormant sprout */}
      {stage === 0 ? (
        <g>
          <path d="M120 148 L120 130" stroke="#5C4A33" strokeWidth="2.8" strokeLinecap="round" />
          <path
            d="M120 132 C108 122, 98 126, 104 134 C109 138, 116 136, 120 132Z"
            fill="#6B945E"
            stroke="#26521A"
            strokeWidth="1.4"
          />
          <path
            d="M120 132 C132 122, 142 126, 136 134 C131 138, 124 136, 120 132Z"
            fill="#81AB73"
            stroke="#26521A"
            strokeWidth="1.4"
          />
        </g>
      ) : null}

      {/* STAGE 1: Tunas — Distinct leaf angles & accents per cluster */}
      {stage === 1 ? (
        <g>
          <path
            d={
              cluster === "notaris"
                ? "M120 148 L120 96"
                : cluster === "jaksa_hakim"
                  ? "M120 148 L120 106"
                  : "M120 148 Q118 122 120 100"
            }
            stroke={st.trunkColor}
            strokeWidth={cluster === "advokat" ? 4.5 : 3.2}
            strokeLinecap="round"
            fill="none"
          />
          {cluster === "notaris" ? (
            <>
              <polygon points="120,76 102,108 138,108" fill={st.canopyPrimary} opacity="0.92" />
              <polygon points="120,94 98,124 142,124" fill={st.canopySecondary} opacity="0.88" />
            </>
          ) : cluster === "jaksa_hakim" ? (
            <>
              <path d="M120 112 L94 98 M120 112 L146 98" stroke={st.trunkColor} strokeWidth="2.4" strokeLinecap="round" />
              <ellipse cx="120" cy="94" rx="34" ry="13" fill={st.canopyPrimary} opacity="0.92" />
            </>
          ) : (
            <>
              <path
                d="M120 108 C98 90, 78 96, 88 112 C96 120, 110 116, 120 108Z"
                fill={st.canopyPrimary}
              />
              <path
                d="M120 108 C142 90, 162 96, 152 112 C144 120, 130 116, 120 108Z"
                fill={st.canopySecondary}
              />
              <circle cx="120" cy="96" r="5" fill={st.accentColor} />
            </>
          )}
        </g>
      ) : null}

      {/* STAGE 2+: Full Archetype Trunk & Canopy distinct per legal cluster */}
      {stage >= 2 ? (
        <g>
          {/* Distinct silhouette per cluster */}
          {cluster === "notaris" ? (
            /* Coniferous Spire (Cemara / Pinus) */
            <>
              <path d="M120 148 L120 68" stroke={st.trunkColor} strokeWidth="7" strokeLinecap="round" />
              <polygon points="120,26 88,74 152,74" fill={st.canopyPrimary} />
              <polygon points="120,52 76,104 164,104" fill={st.canopySecondary} />
              <polygon points="120,80 68,130 172,130" fill={st.canopyPrimary} opacity="0.92" />
              <circle cx="120" cy="24" r="4" fill={st.accentColor} />
            </>
          ) : cluster === "jaksa_hakim" ? (
            /* Wide Balanced Umbrella Rain Tree (Trembesi / Ketapang) */
            <>
              <path d="M120 148 L120 84" stroke={st.trunkColor} strokeWidth="8" strokeLinecap="round" />
              <path
                d="M120 96 L78 72 M120 96 L162 72"
                stroke={st.trunkColor}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <ellipse cx="120" cy="64" rx="74" ry="26" fill={st.canopyPrimary} opacity="0.94" />
              <ellipse cx="86" cy="70" rx="34" ry="18" fill={st.canopySecondary} opacity="0.88" />
              <ellipse cx="154" cy="70" rx="34" ry="18" fill={st.canopySecondary} opacity="0.88" />
              <circle cx="96" cy="58" r="4" fill={st.accentColor} />
              <circle cx="144" cy="58" r="4" fill={st.accentColor} />
            </>
          ) : cluster === "advokat" ? (
            /* Broad Bold Teak Timber Crown (Jati / Ulin) */
            <>
              <path d="M120 148 L120 72" stroke={st.trunkColor} strokeWidth="10" strokeLinecap="round" />
              <path
                d="M120 100 L84 74 M120 94 L156 68 M120 82 L100 54 M120 82 L140 54"
                stroke={st.trunkColor}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M66 78 C54 52, 82 26, 120 26 C158 26, 186 52, 174 78 C164 96, 76 96, 66 78Z"
                fill={st.canopyPrimary}
              />
              <circle cx="94" cy="56" r="18" fill={st.canopySecondary} opacity="0.85" />
              <circle cx="146" cy="56" r="18" fill={st.canopySecondary} opacity="0.85" />
              <circle cx="104" cy="48" r="4.5" fill={st.accentColor} />
              <circle cx="136" cy="52" r="4.5" fill={st.accentColor} />
            </>
          ) : cluster === "corporate" ? (
            /* Structured Symmetrical Layered Mahogany (Mahoni / Karet) */
            <>
              <path d="M120 148 L120 68" stroke={st.trunkColor} strokeWidth="8" strokeLinecap="round" />
              <rect x="74" y="84" width="92" height="28" rx="14" fill={st.canopySecondary} />
              <rect x="84" y="58" width="72" height="28" rx="14" fill={st.canopyPrimary} />
              <rect x="96" y="34" width="48" height="26" rx="13" fill={st.canopySecondary} />
              <circle cx="92" cy="70" r="4" fill={st.accentColor} />
              <circle cx="148" cy="70" r="4" fill={st.accentColor} />
              <circle cx="120" cy="46" r="4.5" fill={st.accentColor} />
            </>
          ) : (
            /* Soaring Branching Research Crown (Kenari / Flamboyan) */
            <>
              <path
                d="M120 148 Q116 112 120 74"
                stroke={st.trunkColor}
                strokeWidth="7.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M120 98 Q96 86 80 64 M120 94 Q144 82 160 60"
                stroke={st.trunkColor}
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="80" cy="58" r="24" fill={st.canopySecondary} opacity="0.9" />
              <circle cx="160" cy="56" r="24" fill={st.canopySecondary} opacity="0.9" />
              <circle cx="120" cy="42" r="30" fill={st.canopyPrimary} opacity="0.94" />
              <circle cx="102" cy="38" r="4.5" fill={st.accentColor} />
              <circle cx="142" cy="44" r="4.5" fill={st.accentColor} />
              <circle cx="120" cy="24" r="4" fill="#FAF4DF" />
            </>
          )}
        </g>
      ) : null}
    </motion.svg>
  );
}

export function ScenarioPreviewSection() {
  const { locale, currentUser } = useApp();
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<(ChoiceLetter | undefined)[]>([
    undefined,
    undefined,
    undefined,
  ]);
  const [done, setDone] = useState(false);

  const currentEvent = PREVIEW_EVENTS[step];
  const selectedLetter = picks[step] ?? null;
  const answeredCount = picks.filter(Boolean).length;
  const stage = done ? 3 : answeredCount;

  const computed = useMemo(() => computePreviewTree(picks), [picks]);
  const activeStyle = CLUSTER_BOTANICAL_STYLE[computed.cluster];

  const handleSelect = (letter: ChoiceLetter) => {
    setPicks((prev) => {
      const next = [...prev];
      next[step] = letter;
      return next;
    });
  };

  const handleNext = () => {
    if (!selectedLetter) return;
    if (step < PREVIEW_EVENTS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setDone(true);
    }
  };

  const handleReset = () => {
    setStep(0);
    setPicks([undefined, undefined, undefined]);
    setDone(false);
  };

  const stageLabel =
    stage === 0
      ? locale === "id"
        ? "Tahap: Siap Tumbuh"
        : "Stage: Seed Ready"
      : stage === 1
        ? locale === "id"
          ? "Tahap: 1. Tunas"
          : "Stage: 1. Sprout"
        : stage === 2
          ? locale === "id"
            ? "Tahap: 2. Batang"
            : "Stage: 2. Trunk"
          : locale === "id"
            ? "Tahap: 3. Daun Penuh"
            : "Stage: 3. Full Canopy";

  return (
    <section
      id="pratinjau"
      className="border-b border-light-outline-variant bg-light-background py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="font-mono text-[11px] font-medium tracking-widest text-light-primary uppercase">
            {locale === "id"
              ? "Diambil dari 45 Skenario Resmi Legit"
              : "Sampled from the Official 45 Scenarios"}
          </span>
          <h2 className="mt-2 font-display text-[30px] font-bold leading-tight text-light-on-surface sm:text-[40px]">
            {locale === "id"
              ? "Coba 3 skenario di bawah. Sekarang."
              : "Try 3 real scenarios below. Right now."}
          </h2>
          <p className="mt-2.5 text-[14px] text-light-on-surface-variant sm:text-[15px]">
            {locale === "id"
              ? "Setiap pilihan membentuk siluet pohon karier yang berbeda—masuk gratis bersama Tunas untuk pemetaan lengkap 45 skenario."
              : "Each choice shapes a distinct career tree silhouette—sign in free with Tunas for the complete 45-scenario assessment."}
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left Card: 3 Real PRD Scenarios (Blind A-D options per RULE-6) */}
          <div className="flex flex-col justify-between rounded-[24px] border border-light-outline-variant bg-light-surface p-5 shadow-[0_12px_32px_-8px_rgba(30,27,22,0.06)] sm:p-7 lg:col-span-6">
            <div>
              {/* Top progress bar */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {PREVIEW_EVENTS.map((ev, i) => (
                    <span
                      key={ev.index}
                      className={`h-1.5 rounded-full transition-[width,background-color] duration-180 ${
                        i <= step || done
                          ? "w-7 bg-light-primary"
                          : "w-2 bg-light-outline-variant"
                      }`}
                    />
                  ))}
                </div>
                <span className="rounded-full bg-light-surface-variant px-3 py-1 font-mono text-[11px] font-medium text-light-primary tabular-nums">
                  {done
                    ? locale === "id"
                      ? "Pratinjau 3/3 Selesai"
                      : "3/3 Preview Complete"
                    : `${SEASON_LABELS[currentEvent.season][locale]} · ${step + 1}/3`}
                </span>
              </div>

              <AnimatePresence mode="wait">
                {!done ? (
                  <motion.div
                    key={currentEvent.index}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18, ease: EASE_UI }}
                    className="mt-5"
                  >
                    <h3 className="font-display text-[22px] font-semibold text-light-on-surface">
                      {currentEvent.title[locale]}
                    </h3>
                    <p className="mt-2 font-serif-accent text-[14.5px] leading-relaxed text-light-on-surface-variant sm:text-[15.5px]">
                      {currentEvent.narrative[locale]}
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {currentEvent.options.map((opt) => {
                        const active = selectedLetter === opt.letter;
                        return (
                          <button
                            key={opt.letter}
                            type="button"
                            onClick={() => handleSelect(opt.letter)}
                            className={`flex items-start gap-3 rounded-[16px] border p-3.5 text-left transition-[transform,border-color,background-color] duration-120 ease-out active:scale-[0.985] ${
                              active
                                ? "border-light-primary bg-light-surface-variant/70"
                                : "border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold ${
                                active
                                  ? "bg-light-primary text-white"
                                  : "bg-light-surface-container text-light-on-surface-variant"
                              }`}
                            >
                              {opt.letter}
                            </span>
                            <span className="text-[12.5px] leading-snug text-light-on-surface">
                              {opt.text[locale]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: EASE_UI }}
                    className="mt-6 rounded-[20px] border border-light-primary/25 bg-tunas-cream/65 p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-3 py-1 font-mono text-[11px] font-medium text-white tabular-nums">
                        {computed.matchPct}%{" "}
                        {locale === "id" ? "Sinyal Awal" : "Early Signal"}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-light-on-surface-variant">
                        {PARENT_CLUSTER_LABELS[computed.cluster][locale]}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-[26px] font-bold text-light-on-surface">
                      {computed.tree.treeName[locale]} —{" "}
                      <span className="text-light-primary">
                        {computed.tree.profession[locale]}
                      </span>
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-light-on-surface-variant">
                      {computed.tree.meaning[locale]}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      <Link
                        href={currentUser ? "/quiz" : "/auth?next=/quiz&mode=register"}
                        className="inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-[transform,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
                      >
                        <span>
                          {locale === "id"
                            ? "Lanjut ke 45 Skenario Gratis"
                            : "Continue to Full 45 Scenarios"}
                        </span>
                        <Icon name="arrow_forward" size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-white px-4 py-2.5 text-[13px] font-medium text-light-on-surface-variant transition-[transform,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.97]"
                      >
                        <Icon name="refresh" size={14} />
                        <span>{locale === "id" ? "Ulangi" : "Reset"}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!done ? (
              <div className="mt-6 flex items-center justify-between border-t border-light-outline-variant/70 pt-4">
                <span className="text-[12px] text-light-on-surface-variant">
                  {selectedLetter
                    ? locale === "id"
                      ? `Pilihan ${selectedLetter} membentuk siluet ${computed.tree.treeName.id}.`
                      : `Choice ${selectedLetter} shapes ${computed.tree.treeName.en}.`
                    : locale === "id"
                      ? "Pilih salah satu respons di atas."
                      : "Pick one response above."}
                </span>
                <button
                  type="button"
                  disabled={!selectedLetter}
                  onClick={handleNext}
                  className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-semibold transition-[transform,background-color,opacity] duration-120 ease-out active:scale-[0.97] ${
                    selectedLetter
                      ? "bg-light-primary text-white hover:bg-light-primary-container"
                      : "cursor-not-allowed bg-light-surface-container-high text-light-on-surface-variant/60"
                  }`}
                >
                  <span>
                    {step === PREVIEW_EVENTS.length - 1
                      ? locale === "id"
                        ? "Lihat Pohon Awal"
                        : "Reveal Preview Tree"
                      : locale === "id"
                        ? "Berikutnya"
                        : "Next"}
                  </span>
                  <Icon name="arrow_forward" size={15} />
                </button>
              </div>
            ) : null}
          </div>

          {/* Right Card: Dynamic Per-Answer Botanical Growth Stage */}
          <div className="flex flex-col rounded-[24px] border border-light-outline-variant bg-light-surface p-5 shadow-[0_12px_32px_-8px_rgba(30,27,22,0.06)] sm:p-7 lg:col-span-6">
            <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant/70 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-light-outline-variant bg-tunas-cream">
                  <img
                    src="/images/tunas-avatar.png"
                    alt="Tunas avatar"
                    className="h-full w-full object-cover"
                  />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-light-on-surface">
                    {locale === "id" ? "Pertumbuhan Pohon" : "Career Tree Growth"}
                  </p>
                  <p className="font-mono text-[10px] tracking-wider text-light-on-surface-variant uppercase">
                    {answeredCount > 0
                      ? `${computed.tree.treeName[locale]} · ${PARENT_CLUSTER_LABELS[computed.cluster][locale]}`
                      : "AKAR · BATANG · DAUN"}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-light-surface-container px-3 py-1 font-mono text-[11px] font-medium text-light-on-surface-variant">
                {stageLabel}
              </span>
            </div>

            {/* 3 Stage Pills */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { idx: 1, icon: "spa" as const, label: "1. Tunas" },
                { idx: 2, icon: "park" as const, label: "2. Batang" },
                { idx: 3, icon: "forest" as const, label: "3. Daun" },
              ].map((st) => {
                const reached = stage >= st.idx;
                return (
                  <div
                    key={st.label}
                    className={`flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors duration-180 ${
                      reached
                        ? "border-light-primary/40 bg-light-surface-variant text-light-primary"
                        : "border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant"
                    }`}
                  >
                    <Icon name={st.icon} size={14} />
                    <span>{st.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Live Morphing Tree Visual — Distinct per Cluster + Real Watercolor Medallion at Stage 3 */}
            <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-[20px] border border-light-outline-variant/70 bg-tunas-cream/65 p-6 text-center">
              {done ? (
                <motion.div
                  key={`done-${computed.tree.id}`}
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.36, ease: EASE_TREE }}
                  className="flex flex-col items-center"
                >
                  <TreeVisual
                    treeId={computed.tree.id}
                    alt={computed.tree.treeName[locale]}
                    variant="medallion"
                    sizeClass="h-44 w-44"
                  />
                  <span className="mt-3 rounded-full bg-light-primary px-3.5 py-1 font-mono text-xs font-semibold text-white tabular-nums">
                    {computed.tree.treeName[locale]} · {computed.matchPct}%
                  </span>
                </motion.div>
              ) : (
                <DynamicClusterTreeSvg
                  cluster={computed.cluster}
                  stage={stage}
                  label={stageLabel}
                />
              )}

              <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-light-on-surface-variant">
                {stage === 0
                  ? locale === "id"
                    ? "Jawab skenario ke-1 di kiri—setiap jawaban menumbuhkan bentuk pohon karier yang berbeda."
                    : "Answer scenario #1 on the left—each choice grows a distinct career tree silhouette."
                  : done
                    ? locale === "id"
                      ? `Pohon awalmu mengarah ke ${computed.tree.treeName.id}. Selesaikan 45 skenario penuh untuk akurasi 12 dimensi.`
                      : `Your initial preview points toward ${computed.tree.treeName.en}. Complete all 45 scenarios for full 12-dimension precision.`
                    : activeStyle.silhouetteNote[locale]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
