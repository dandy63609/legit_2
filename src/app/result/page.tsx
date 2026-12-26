"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { gridCell, SlidingThumb } from "@/components/motion/SlidingThumb";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { TreeVisual } from "@/components/ui/TreeVisual";
import { useApp } from "@/context/AppContext";
import {
  DIMENSION_LABELS,
  PARENT_CLUSTER_LABELS,
  TREE_MAP,
} from "@/data/trees";
import { getOpportunityImage, TREE_IMAGE_MAP } from "@/lib/treeImages";
import { EASE_TREE, EASE_UI, SPRING_TUNAS_POP } from "@/lib/motion";
import type { TreeId } from "@/types/legit";

type ReportTab = "ringkasan" | "pohon" | "peluang";

const TAB_ORDER: ReportTab[] = ["ringkasan", "pohon", "peluang"];

/** Says whether an opportunity belongs to the student's own career path. There is no score behind it. */
function PathTag({ onPath, isId }: { onPath: boolean; isId: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
        onPath ? "bg-light-primary text-white" : "bg-light-surface text-light-on-surface"
      }`}
    >
      {onPath ? (isId ? "Sejalur denganmu" : "On your path") : isId ? "Jalur lain" : "Another path"}
    </span>
  );
}

export default function ResultPage() {
  const router = useRouter();
  const {
    hydrated,
    locale,
    setLocale,
    currentUser,
    savedResult,
    pendingResultSync,
    retrySaveResult,
    resetQuizDraft,
    opportunities,
    todayDate,
  } = useApp();
  const isId = locale === "id";

  const [revealKey, setRevealKey] = useState(0);
  const [showReplayLoading, setShowReplayLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<ReportTab>("ringkasan");
  const [expandAllDims, setExpandAllDims] = useState(false);
  const [expandOtherTrees, setExpandOtherTrees] = useState(false);
  const [specimenTreeId, setSpecimenTreeId] = useState<TreeId | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [retryingSync, setRetryingSync] = useState(false);

  const desktopScoreRef = useRef<HTMLSpanElement | null>(null);
  const mobileScoreRef = useRef<HTMLSpanElement | null>(null);

  const primaryTree = savedResult ? TREE_MAP[savedResult.primaryTreeId] : null;
  const primaryRank = savedResult?.ranking[0] ?? null;

  // Signature Moment C: rAF Number Ticker mutating desktop & mobile score refs directly (0 React re-renders)
  useEffect(() => {
    if (!primaryRank || showReplayLoading) return;
    const target = primaryRank.percentage;
    const targets = [desktopScoreRef.current, mobileScoreRef.current].filter(
      Boolean
    ) as HTMLSpanElement[];
    if (targets.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      targets.forEach((el) => {
        el.textContent = `${target}%`;
      });
      return;
    }

    targets.forEach((el) => {
      el.textContent = "0%";
    });

    let rafId = 0;
    const delayMs = 220;
    const durationMs = 560;
    const startTime = performance.now() + delayMs;

    const tick = (now: number) => {
      if (now < startTime) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(eased * target);
      targets.forEach((el) => {
        el.textContent = `${currentVal}%`;
      });
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [primaryRank, revealKey, showReplayLoading]);

  const sortedDimensions = useMemo(() => {
    if (!savedResult) return [];
    return [...savedResult.dimensionScores].sort((a, b) => b.score - a.score);
  }, [savedResult]);

  const matchedOpportunities = useMemo(() => {
    if (!savedResult) return [];
    const today = todayDate || "2026-01-01";
    const active = opportunities.filter(
      (op) => !op.isArchived && op.deadline >= today
    );
    const sameCluster = active.filter((op) =>
      op.tracks.includes(savedResult.parentClusterId)
    );
    const fallback = active.filter(
      (op) => !op.tracks.includes(savedResult.parentClusterId)
    );
    return [...sameCluster, ...fallback].slice(0, 3);
  }, [opportunities, savedResult, todayDate]);

  const triggerReplayReveal = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setRevealKey((k) => k + 1);
      return;
    }
    setShowReplayLoading(true);
    window.setTimeout(() => {
      setShowReplayLoading(false);
      setRevealKey((k) => k + 1);
    }, 780);
  };

  const handleCopySummary = async () => {
    if (!savedResult || !primaryTree || !primaryRank) return;
    const topDimNames = savedResult.topDimensions
      .map((code) => DIMENSION_LABELS[code][locale])
      .join(", ");
    const text = isId
      ? `Pohon Karier Hukumku di Legit: ${primaryTree.treeName.id} — ${primaryTree.profession.id} (${primaryRank.percentage}% cocok).\n3 Kekuatan Utama: ${topDimNames}.\nCoba gratis di Legit (Pohon Karier Hukum Indonesia).`
      : `My Legal Career Tree on Legit: ${primaryTree.treeName.en} — ${primaryTree.profession.en} (${primaryRank.percentage}% match).\nTop 3 Strengths: ${topDimNames}.\nTry it free on Legit.`;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 2400);
  };

  const handleRetake = () => {
    resetQuizDraft();
    router.push("/quiz");
  };

  // Empty state if user has not completed quiz yet
  if (hydrated && (!savedResult || !primaryTree || !primaryRank)) {
    return (
      <div className="legit-route-enter editorial-grid-bg flex min-h-screen flex-col items-center justify-center bg-tunas-cream px-4 py-12 text-center">
        <div className="w-full max-w-md rounded-3xl border border-light-outline-variant bg-white p-8 shadow-lg">
          <img
            src="/images/tunas-reading.png"
            alt="Tunas"
            className="mx-auto h-24 w-24 object-contain"
          />
          <h1 className="mt-4 font-display text-[30px] font-semibold text-light-on-surface">
            {isId ? "Pohon Kariermu belum tumbuh" : "Your Career Tree isn't ready yet"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-light-on-surface-variant">
            {isId
              ? "Selesaikan 45 skenario singkat (~12 menit) untuk melihat pohon utamamu, peta kecocokan 16 profesi hukum, dan peluang pilihan Tunas."
              : "Complete the 45-scenario reflection (~12 min) to unlock your primary Career Tree, 16-profession fit map, and matched opportunities."}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href={currentUser ? "/quiz" : "/auth?next=/quiz&mode=register"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-white transition-[background-color] duration-120 hover:bg-light-primary-container"
            >
              {isId ? "Mulai Pohon Karier Gratis" : "Start Free Career Tree"}
              <Icon name="arrow_forward" size={16} />
            </Link>
            <Link
              href={currentUser ? "/dashboard" : "/"}
              className="rounded-full border border-light-outline-variant px-5 py-2.5 text-sm font-medium text-light-on-surface-variant hover:bg-light-surface-container-low"
            >
              {currentUser
                ? isId
                  ? "Kembali ke Dashboard"
                  : "Back to Dashboard"
                : isId
                  ? "Kembali ke Beranda"
                  : "Back Home"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!savedResult || !primaryTree || !primaryRank) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-tunas-cream text-sm text-light-on-surface-variant">
        {isId ? "Memuat laporan Pohon Karier..." : "Loading Career Tree report..."}
      </div>
    );
  }

  const top3Trees = savedResult.ranking.slice(0, 3);
  const other13Trees = savedResult.ranking.slice(3);
  const highestOtherPct = other13Trees[0]?.percentage ?? 0;
  const lowestOtherPct = other13Trees[other13Trees.length - 1]?.percentage ?? 0;

  const visibleDims = expandAllDims
    ? sortedDimensions
    : sortedDimensions.slice(0, 3);
  const topDim = sortedDimensions[0];
  const topDimPct = topDim ? Math.round((topDim.score / 5) * 100) : 85;
  const featuredOpp = matchedOpportunities[0] ?? null;

  const specimenTree = specimenTreeId ? TREE_MAP[specimenTreeId] : null;
  const specimenRank = specimenTreeId
    ? savedResult.ranking.find((r) => r.treeId === specimenTreeId)
    : null;

  return (
    <div className="legit-route-enter min-h-screen bg-light-background text-light-on-surface">
      {/* Interactive Stitch Reveal Loading Overlay (Desktop + Mobile) */}
      <AnimatePresence>
        {showReplayLoading ? (
          <motion.div
            key="reveal-loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-light-background px-6 text-center"
            aria-live="polite"
          >
            <div className="flex max-w-md flex-col items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-light-outline-variant bg-tunas-cream text-light-primary">
                <Icon name="forest" size={34} />
              </div>
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-light-on-surface-variant">
                  {isId ? "45/45 Skenario Selesai" : "45/45 Scenarios Complete"}
                </span>
                <h2 className="mt-2 font-display text-[28px] font-semibold leading-tight text-light-on-surface sm:text-[36px]">
                  {isId
                    ? "Karir yang paling cocok untukmu adalah..."
                    : "Your closest legal career tree is..."}
                </h2>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* =====================================================================
          MOBILE LAYOUT (< md): Exact Stitch 06 Grounded-Root Botanical Broadsheet
         ===================================================================== */}
      <div className="md:hidden">
        {/* 1. Opening Fold: Grounded-Root Botanical Broadsheet */}
        <section
          key={`mob-${revealKey}`}
          className="editorial-grid-bg flex min-h-screen flex-col justify-between overflow-hidden border-b border-light-outline-variant bg-tunas-cream px-5 pb-0 pt-5"
        >
          {/* Minimalist Masthead Top Bar */}
          <header className="flex items-center justify-between border-b border-light-on-surface/15 pb-3">
            <Link href="/dashboard" className="inline-flex items-center gap-2">
              <img
                src="/images/legit-emblem.png"
                alt="Logo Legit"
                className="h-7 w-7 rounded-full border border-light-outline-variant bg-light-surface object-contain p-0.5"
              />
              <span className="font-display text-lg font-semibold text-light-primary">
                Legit
              </span>
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={triggerReplayReveal}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-on-surface/25 bg-tunas-cream px-3 py-1.5 text-xs font-medium text-light-on-surface-variant transition-colors duration-120 hover:text-light-on-surface"
              >
                <Icon name="autoplay" size={14} className="text-light-primary" />
                <span>{isId ? "Putar Reveal" : "Replay"}</span>
              </button>
              <button
                type="button"
                onClick={() => setLocale(isId ? "en" : "id")}
                className="inline-flex h-8 items-center rounded-full border border-light-on-surface/20 bg-white/75 px-2.5 font-mono text-[11px] font-semibold text-light-on-surface-variant uppercase"
              >
                {locale}
              </button>
            </div>
          </header>

          {/* Pending Cloud Sync Banner (Mobile) */}
          {pendingResultSync ? (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-light-tertiary/30 bg-light-tertiary-container px-3 py-2 text-[11px] text-light-on-tertiary-container">
              <span>{isId ? "Sinkronisasi cloud tertunda." : "Cloud sync pending."}</span>
              <button
                type="button"
                disabled={retryingSync}
                onClick={async () => {
                  setRetryingSync(true);
                  await retrySaveResult();
                  setRetryingSync(false);
                }}
                className="rounded-full bg-light-tertiary px-2.5 py-1 font-semibold text-white"
              >
                {isId ? "Simpan Ulang" : "Retry"}
              </button>
            </div>
          ) : null}

          {/* Broadsheet Editorial Copy & CTA (Left-aligned per Stitch Mobile 06) */}
          <div className="flex flex-col gap-4 pb-4 pt-6">
            <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
              <span className="font-display text-xs text-light-on-surface-variant">
                {isId
                  ? "Karir yang paling cocok untukmu adalah..."
                  : "Your best-fit legal career is..."}
              </span>
              <span
                ref={mobileScoreRef}
                className="font-mono text-base font-bold text-light-primary tabular-nums"
              >
                {primaryRank.percentage}%
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.14, ease: EASE_UI }}
              className="flex flex-col gap-1"
            >
              <div className="font-display text-[40px] font-semibold leading-none tracking-tight text-light-primary">
                {primaryTree.treeName[locale]}
              </div>
              <h1 className="text-[22px] font-semibold text-light-on-surface">
                {primaryTree.profession[locale]}
              </h1>
              <p className="pt-1 text-xs leading-relaxed text-light-on-surface-variant">
                {primaryTree.meaning[locale]}
              </p>
            </motion.div>

            <div className="flex items-center justify-between gap-3 border-t border-light-outline-variant pt-3">
              <a
                href="#penjelasan-pohon-mobile"
                className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs"
              >
                <span>
                  {isId ? "Lihat Statistik & Penjelasan" : "Explore Stats"}
                </span>
                <Icon name="arrow_downward" size={14} />
              </a>
              <span className="font-mono text-xs font-medium text-light-on-surface-variant tabular-nums">
                {primaryTree.plateNumber} / 16
              </span>
            </div>
          </div>

          {/* Bottom Stage: Oversized Tree Anchored Flush to Bottom Edge */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.42, ease: EASE_TREE }}
            className="-mx-4 mt-auto flex items-end justify-center"
          >
            <img
              src={TREE_IMAGE_MAP[primaryTree.id]}
              alt={`${primaryTree.treeName[locale]} — ${primaryTree.profession[locale]}`}
              className="-mb-10 h-auto w-[23rem] max-w-none object-contain object-bottom mix-blend-multiply"
            />
          </motion.div>
        </section>

        {/* 2. Mobile Below-the-Fold Tabbed Report */}
        <div
          id="penjelasan-pohon-mobile"
          className="editorial-grid-bg mx-auto flex max-w-md scroll-mt-4 flex-col gap-6 px-4 py-8"
        >
          {/* Segmented 3-Tab Pill Bar (Profil | Pohon | Aksi & Event) */}
          <div
            role="tablist"
            aria-label="Bagian laporan hasil mobile"
            className="grid grid-cols-3 gap-1 rounded-full border border-light-outline-variant bg-light-surface-container p-1"
          >
            <SlidingThumb at={TAB_ORDER.indexOf(activeTab)} radius={16} className="bg-light-primary" />
            {(
              [
                { id: "ringkasan", label: isId ? "Profil" : "Profile" },
                { id: "pohon", label: isId ? "Pohon" : "Trees" },
                { id: "peluang", label: isId ? "Aksi & Event" : "Actions" },
              ] as const
            ).map((tab, i) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  style={gridCell(i)}
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-full px-2.5 py-2 text-center text-xs font-semibold transition-colors duration-200 ${
                    active
                      ? "text-white"
                      : "text-light-on-surface-variant"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {/* MOBILE TAB 1: PROFIL */}
            {activeTab === "ringkasan" ? (
              <motion.div
                key="mob-tab-profil"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_UI }}
                className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface p-4"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-secondary">
                    {isId
                      ? `Tentang ${primaryTree.treeName.id}`
                      : `About ${primaryTree.treeName.en}`}
                  </span>
                  <h2 className="font-display text-2xl font-semibold leading-snug text-light-on-surface">
                    {primaryTree.oneLineRole[locale]}
                  </h2>
                  <p className="pt-1 text-xs leading-relaxed text-light-on-surface-variant">
                    {isId
                      ? `Dari 45 skenario, jawabanmu paling menonjol di ${savedResult.topDimensions
                          .map((d) => DIMENSION_LABELS[d].id)
                          .join(", ")}.`
                      : `Across 45 scenarios, your strongest signals were ${savedResult.topDimensions
                          .map((d) => DIMENSION_LABELS[d].en)
                          .join(", ")}.`}
                  </p>
                </div>

                {/* Closest Dimension Block */}
                <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-light-on-surface-variant">
                      {isId ? "Dimensi Terdekat" : "Top Dimension"}
                    </span>
                    <span className="font-mono font-bold text-light-primary tabular-nums">
                      {topDimPct}%
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-light-on-surface">
                    {topDim ? DIMENSION_LABELS[topDim.code][locale] : "—"}
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container">
                    <div
                      className="h-full w-full origin-left rounded-full bg-light-primary"
                      style={{ transform: `scaleX(${Math.max(topDimPct / 100, 0.1)})` }}
                    />
                  </div>
                  {expandAllDims ? (
                    <div className="mt-2 space-y-2 border-t border-light-outline-variant/60 pt-2">
                      {sortedDimensions.slice(1).map((dim) => {
                        const pct = Math.round((dim.score / 5) * 100);
                        return (
                          <div key={dim.code} className="space-y-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-light-on-surface">
                                {DIMENSION_LABELS[dim.code][locale]}
                              </span>
                              <span className="font-mono text-light-on-surface-variant tabular-nums">
                                {pct}%
                              </span>
                            </div>
                            <div className="h-1 w-full overflow-hidden rounded-full bg-light-surface-container">
                              <div
                                className="h-full w-full origin-left rounded-full bg-tunas-leaf/80"
                                style={{ transform: `scaleX(${pct / 100})` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setExpandAllDims((v) => !v)}
                    className="self-start pt-1 text-[11px] font-semibold text-light-primary"
                  >
                    {expandAllDims
                      ? isId
                        ? "Ringkas dimensi ↑"
                        : "Collapse dimensions ↑"
                      : isId
                        ? "Lihat semua 12 dimensi →"
                        : "See all 12 dimensions →"}
                  </button>
                </div>

                {/* Formal Careers */}
                <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-3.5">
                  <span className="text-xs font-medium text-light-on-surface-variant">
                    {isId ? "Rekomendasi Karier Formal" : "Formal Career Path"}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {primaryTree.careerPath[locale].map((step) => (
                      <span
                        key={step}
                        className="rounded-full bg-tunas-cream px-3 py-1 text-[11px] font-medium text-light-on-surface"
                      >
                        {step}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : null}

            {/* MOBILE TAB 2: POHON */}
            {activeTab === "pohon" ? (
              <motion.div
                key="mob-tab-pohon"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_UI }}
                className="flex flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-light-on-surface-variant">
                    {isId ? "3 Pohon Terdekat" : "Top 3 Closest Trees"}
                  </span>
                  <span className="font-semibold text-light-primary">
                    {isId ? "Kecocokan" : "Match"}
                  </span>
                </div>

                <div className="divide-y divide-light-outline-variant">
                  {top3Trees.map((entry, idx) => {
                    const t = TREE_MAP[entry.treeId];
                    return (
                      <button
                        key={entry.treeId}
                        type="button"
                        onClick={() => setSpecimenTreeId(entry.treeId)}
                        className="flex w-full items-center justify-between gap-3 py-3 text-left"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={TREE_IMAGE_MAP[t.id]}
                            alt={t.treeName[locale]}
                            className="h-10 w-10 shrink-0 rounded-lg border border-light-outline-variant bg-tunas-cream object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-light-on-surface">
                              #{idx + 1} {t.treeName[locale]}
                            </p>
                            <p className="truncate text-xs text-light-on-surface-variant">
                              {t.profession[locale]}
                            </p>
                          </div>
                        </div>
                        <div className="flex w-16 shrink-0 flex-col items-end gap-1">
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              idx === 0
                                ? "text-light-primary"
                                : "text-light-on-surface"
                            }`}
                          >
                            {entry.percentage}%
                          </span>
                          <div className="h-1 w-full overflow-hidden rounded-full bg-light-surface-container">
                            <div
                              className={`h-full w-full origin-left rounded-full ${
                                idx === 0
                                  ? "bg-light-primary"
                                  : idx === 1
                                    ? "bg-light-primary/70"
                                    : "bg-light-primary/50"
                              }`}
                              style={{ transform: `scaleX(${entry.percentage / 100})` }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Collapsible 13 Remaining Trees */}
                <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3">
                  <button
                    type="button"
                    aria-expanded={expandOtherTrees}
                    onClick={() => setExpandOtherTrees((v) => !v)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="text-xs font-semibold text-light-on-surface">
                      {isId
                        ? `Lihat 13 pohon lainnya (${highestOtherPct}% → ${lowestOtherPct}%)`
                        : `Remaining 13 trees (${highestOtherPct}% → ${lowestOtherPct}%)`}
                    </span>
                    <span
                      className={`transition-transform duration-160 ${
                        expandOtherTrees ? "rotate-180" : ""
                      }`}
                    >
                      <Icon name="expand_more" size={18} />
                    </span>
                  </button>

                  <div
                    className="legit-accordion"
                    data-open={expandOtherTrees ? "true" : "false"}
                  >
                    <div>
                      <div className="mt-2.5 flex flex-col gap-1.5 border-t border-light-outline-variant pt-2.5">
                        {other13Trees.map((entry, idx) => {
                          const t = TREE_MAP[entry.treeId];
                          return (
                            <button
                              key={entry.treeId}
                              type="button"
                              onClick={() => setSpecimenTreeId(entry.treeId)}
                              className="flex items-center justify-between py-1 text-left text-xs"
                            >
                              <span className="truncate text-light-on-surface">
                                {idx + 4}. {t.treeName[locale].replace(/^Pohon\s+/i, "")} ·{" "}
                                <span className="text-light-on-surface-variant">
                                  {t.shortHubLabel[locale]}
                                </span>
                              </span>
                              <span className="font-mono font-semibold tabular-nums">
                                {entry.percentage}%
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}

            {/* MOBILE TAB 3: AKSI & EVENT (Editorial Growth Ledger + Featured Event Card) */}
            {activeTab === "peluang" ? (
              <motion.div
                key="mob-tab-aksi"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_UI }}
                className="flex flex-col gap-4"
              >
                {/* Editorial Growth Ledger (01 — 02) */}
                <div className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-light-secondary">
                      {isId ? "Catatan Pertumbuhan" : "Growth Notes"}
                    </span>
                    <span className="font-mono text-xs text-light-on-surface-variant">
                      01—02
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="shrink-0 pt-0.5 font-mono text-xs font-bold text-light-primary tabular-nums">
                      01
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-light-on-surface">
                        {isId ? "Perlu Diasah Lebih Tajam" : "Watch-Outs"}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-light-on-surface-variant">
                        {primaryTree.watchOuts[locale].join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 border-t border-light-outline-variant pt-3.5">
                    <span className="shrink-0 pt-0.5 font-mono text-xs font-bold text-light-primary tabular-nums">
                      02
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-light-on-surface">
                        {isId ? "Perlu Ditumbuhkan" : "Care Tips"}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-light-on-surface-variant">
                        {primaryTree.careTips[locale].join(" · ")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Connected Event Card with Static Frosted Blurry Overlap CTA */}
                {featuredOpp ? (
                  <article className="relative flex flex-col overflow-hidden rounded-3xl border border-light-outline-variant bg-light-surface shadow-xs">
                    <div className="relative h-40 w-full overflow-hidden bg-tunas-cream">
                      <img
                        src={getOpportunityImage(featuredOpp.category, 0)}
                        alt={featuredOpp.title[locale]}
                        className="h-full w-full object-cover object-center"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-light-surface via-light-surface/75 to-transparent"
                      />
                      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-1.5">
                        <span className="inline-flex items-center rounded-full border border-white/20 bg-light-on-surface/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                          {featuredOpp.category === "competition"
                            ? "Lomba"
                            : featuredOpp.category === "certification"
                              ? "Sertifikasi"
                              : "Event"}
                        </span>
                        <PathTag
                          onPath={featuredOpp.tracks.includes(savedResult.parentClusterId)}
                          isId={isId}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 bg-light-surface px-5 pb-16 pt-1">
                      <h3 className="font-display text-lg font-semibold leading-snug text-light-on-surface">
                        {featuredOpp.title[locale]}
                      </h3>
                      <p className="text-xs text-light-on-surface-variant">
                        {isId ? "Tenggat" : "Due"} {featuredOpp.deadline} ·{" "}
                        {featuredOpp.organizer}
                      </p>
                      <p className="line-clamp-2 text-xs text-light-on-surface-variant/85">
                        {featuredOpp.summary[locale]}
                      </p>
                    </div>

                    {/* Static Blurry Overlap CTA Band */}
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-light-surface via-light-surface/85 to-transparent px-5 pb-4 pt-10 backdrop-blur-[3px]">
                      <Link
                        href="/dashboard?tab=peluang"
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/30 bg-light-primary/95 px-5 py-2.5 text-xs font-semibold text-white shadow-md backdrop-blur-md"
                      >
                        <span>
                          {isId ? "Lihat Selengkapnya" : "Explore More"}
                        </span>
                        <Icon name="arrow_forward" size={14} />
                      </Link>
                    </div>
                  </article>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Stacked Full-Width Action Buttons (Exact Stitch Mobile 06) */}
          <div className="flex flex-col gap-2.5 pt-1">
            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-white shadow-xs"
            >
              <span>{isId ? "Masuk ke Dashboard" : "Go to Dashboard"}</span>
              <Icon name="arrow_forward" size={15} />
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2.5 text-xs font-semibold text-light-on-surface"
              >
                <Icon name="refresh" size={14} />
                {isId ? "Ulangi Kuis" : "Retake"}
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2.5 text-xs font-semibold text-light-on-surface"
              >
                <Icon name={copiedNotice ? "check" : "copy"} size={14} />
                {copiedNotice
                  ? isId
                    ? "Disalin!"
                    : "Copied!"
                  : isId
                    ? "Salin Hasil"
                    : "Copy"}
              </button>
            </div>
          </div>

          <footer className="pb-2 text-center text-[11px] text-light-on-surface-variant">
            {isId
              ? "Alat refleksi minat berbasis literatur · Bukan diagnosis psikologis klinis."
              : "Literature-based career reflection tool · Not a clinical diagnosis."}
          </footer>
        </div>
      </div>

      {/* =====================================================================
          DESKTOP LAYOUT (>= md): Exact Stitch 06 v2 Centered Botanical Medallion
         ===================================================================== */}
      <div className="hidden md:block">
        {/* 1. Opening Fold: Centered Botanical Medallion */}
        <section className="editorial-grid-bg flex flex-col justify-between border-b border-light-outline-variant bg-tunas-cream px-8 pb-12 pt-6 lg:px-12">
          <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 border-b border-light-on-surface/15 pb-4">
            <Link href="/dashboard" className="inline-flex items-center gap-2.5">
              <img
                src="/images/legit-emblem.png"
                alt="Logo Legit"
                className="h-9 w-9 rounded-full border border-light-outline-variant bg-light-surface object-contain p-1"
              />
              <span className="font-display text-xl font-semibold text-light-primary">
                Legit
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={triggerReplayReveal}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2 text-xs font-medium text-light-on-surface transition-[background-color] duration-120 hover:bg-light-surface-container-low"
              >
                <Icon name="autoplay" size={14} className="text-light-primary" />
                <span>{isId ? "Putar Ulang Reveal" : "Replay Reveal"}</span>
              </button>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2 text-xs font-semibold text-light-on-surface transition-[background-color] duration-120 hover:bg-light-surface-container-low"
              >
                <Icon name="refresh" size={14} />
                <span>{isId ? "Ulangi Kuis" : "Retake Quiz"}</span>
              </button>
              <button
                type="button"
                onClick={() => setLocale(isId ? "en" : "id")}
                className="inline-flex h-9 items-center rounded-full border border-light-outline-variant bg-light-surface px-3 font-mono text-xs font-semibold text-light-on-surface-variant uppercase hover:bg-light-surface-container-low"
              >
                {locale}
              </button>
            </div>
          </header>

          {pendingResultSync ? (
            <div className="mx-auto mt-4 flex w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-light-tertiary/30 bg-light-tertiary-container px-4 py-3 text-xs text-light-on-tertiary-container">
              <span>
                {isId
                  ? "Hasilmu tersimpan di perangkat ini, namun sinkronisasi cloud tertunda."
                  : "Your result is saved locally, but cloud sync is pending."}
              </span>
              <button
                type="button"
                disabled={retryingSync}
                onClick={async () => {
                  setRetryingSync(true);
                  await retrySaveResult();
                  setRetryingSync(false);
                }}
                className="rounded-full bg-light-tertiary px-3.5 py-1.5 font-semibold text-white disabled:opacity-60"
              >
                {retryingSync
                  ? isId
                    ? "Menyimpan..."
                    : "Syncing..."
                  : isId
                    ? "Simpan Ulang"
                    : "Retry Sync"}
              </button>
            </div>
          ) : null}

          {/* Centered Botanical Medallion Reveal Stage */}
          <div
            key={`desk-${revealKey}`}
            className="mx-auto flex w-full max-w-2xl flex-col items-center pb-4 pt-10 text-center"
          >
            <span className="font-mono text-xs uppercase tracking-widest text-light-on-surface-variant">
              {isId ? "Karir paling cocok untukmu" : "Your best-fit legal career"}
            </span>

            <div className="relative my-6 flex flex-col items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.86 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.34, ease: EASE_TREE }}
                className="flex h-72 w-72 items-center justify-center overflow-hidden rounded-full border border-light-outline-variant bg-light-surface p-6 shadow-xs"
              >
                <img
                  src={TREE_IMAGE_MAP[primaryTree.id]}
                  alt={`${primaryTree.treeName[locale]} — ${primaryTree.profession[locale]}`}
                  className="h-full w-full object-contain"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.78, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ ...SPRING_TUNAS_POP, delay: 0.2 }}
                className="-mt-4 inline-flex items-center gap-2.5 rounded-full border border-light-surface bg-light-primary px-5 py-2 text-white shadow-md"
              >
                <span className="font-mono text-sm font-bold tabular-nums">
                  <span ref={desktopScoreRef}>{primaryRank.percentage}%</span>{" "}
                  {isId ? "Cocok" : "Match"}
                </span>
                <span className="opacity-50">·</span>
                <span className="font-mono text-xs tabular-nums">
                  {primaryTree.plateNumber} / 16 {isId ? "Pohon" : "Trees"}
                </span>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.28, ease: EASE_UI }}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <div className="font-display text-[54px] font-semibold leading-none tracking-tight text-light-primary">
                {primaryTree.treeName[locale]}
              </div>
              <h1 className="text-[26px] font-semibold text-light-on-surface">
                {primaryTree.profession[locale]}
              </h1>
              <p className="max-w-lg pt-1 text-base leading-relaxed text-light-on-surface-variant">
                {primaryTree.meaning[locale]}
              </p>

              <div className="pt-5">
                <a
                  href="#laporan-ringkas"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-7 py-3 text-sm font-semibold text-white shadow-xs transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98]"
                >
                  <span>
                    {isId
                      ? "Lihat Statistik & Penjelasan"
                      : "Explore Stats & Breakdown"}
                  </span>
                  <Icon name="arrow_downward" size={15} />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. Desktop Below-the-Fold Tabbed Report */}
        <div
          id="laporan-ringkas"
          className="editorial-grid-bg mx-auto flex max-w-6xl scroll-mt-4 flex-col gap-6 px-8 py-10 lg:px-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div
              role="tablist"
              aria-label="Bagian laporan hasil"
              className="inline-grid grid-cols-[auto_auto_auto] gap-1 rounded-full border border-light-outline-variant bg-light-surface-container p-1"
            >
              <SlidingThumb at={TAB_ORDER.indexOf(activeTab)} radius={16} className="bg-light-primary" />
              {(
                [
                  {
                    id: "ringkasan",
                    label: isId ? "Ringkasan & Dimensi" : "Summary & Dimensions",
                  },
                  {
                    id: "pohon",
                    label: isId ? "Peta 16 Pohon" : "16-Tree Map",
                  },
                  {
                    id: "peluang",
                    label: isId ? "Aksi & Peluang" : "Actions & Events",
                  },
                ] as const
              ).map((tab, i) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    style={gridCell(i)}
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-full px-5 py-2 text-xs font-semibold transition-colors duration-200 ${
                      active
                        ? "text-white"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-light-on-surface-variant">
              {isId
                ? "Pilih tab untuk melihat detail ringkas"
                : "Pick a tab for concise details"}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "ringkasan" ? (
              <motion.section
                key="desk-tab-ringkasan"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_UI }}
                className="grid grid-cols-12 items-stretch gap-6"
              >
                <div className="col-span-6 flex flex-col justify-between gap-6 rounded-2xl border border-light-outline-variant bg-light-surface p-6">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-light-secondary">
                      {isId
                        ? `Tentang ${primaryTree.treeName.id}`
                        : `About ${primaryTree.treeName.en}`}
                    </span>
                    <h2 className="font-display text-[26px] font-semibold leading-snug text-light-on-surface">
                      {primaryTree.oneLineRole[locale]}
                    </h2>
                    <p className="pt-1 text-sm leading-relaxed text-light-on-surface-variant">
                      {isId
                        ? `Dari 45 skenario, jawabanmu paling kuat menonjolkan ${savedResult.topDimensions
                            .map((d) => DIMENSION_LABELS[d].id)
                            .join(", ")}. Kekuatan utama: ${primaryTree.strengths.id.join(
                            "; "
                          )}.`
                        : `Across 45 scenarios, your responses most strongly reflected ${savedResult.topDimensions
                            .map((d) => DIMENSION_LABELS[d].en)
                            .join(", ")}. Core strengths: ${primaryTree.strengths.en.join(
                            "; "
                          )}.`}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
                    <span className="text-xs font-medium text-light-on-surface-variant">
                      {isId ? "Jalur Karier Formal" : "Formal Career Path"}
                    </span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {primaryTree.careerPath[locale].map((step) => (
                        <span
                          key={step}
                          className="rounded-full border border-light-outline-variant bg-tunas-cream px-3 py-1 text-xs font-medium text-light-on-surface"
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="col-span-6 flex flex-col justify-between gap-5 rounded-2xl border border-light-outline-variant bg-tunas-cream p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-light-primary">
                      {isId ? "Dimensi Terdekat" : "Top Dimensions"} ·{" "}
                      {PARENT_CLUSTER_LABELS[primaryTree.parentCluster][locale]}
                    </span>
                    <span className="font-mono text-sm font-bold text-light-primary tabular-nums">
                      {topDimPct}%
                    </span>
                  </div>

                  <div className="flex flex-col gap-4">
                    {visibleDims.map((dim, idx) => {
                      const pct = Math.round((dim.score / 5) * 100);
                      const barColor =
                        idx === 0
                          ? "bg-light-primary"
                          : idx === 1
                            ? "bg-tunas-leaf"
                            : idx === 2
                              ? "bg-tunas-gold"
                              : "bg-light-outline/60";
                      return (
                        <div key={dim.code} className="flex flex-col gap-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-light-on-surface">
                              {DIMENSION_LABELS[dim.code][locale]}
                            </span>
                            <span
                              className={`font-mono font-semibold tabular-nums ${
                                idx < 2
                                  ? "text-light-primary"
                                  : "text-light-on-surface-variant"
                              }`}
                            >
                              {pct}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-light-surface">
                            <div
                              className={`h-full w-full origin-left rounded-full ${barColor}`}
                              style={{ transform: `scaleX(${Math.max(pct / 100, 0.08)})` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandAllDims((v) => !v)}
                    className="self-start text-xs font-semibold text-light-primary hover:underline"
                  >
                    {expandAllDims
                      ? isId
                        ? "Tampilkan 3 dimensi teratas ↑"
                        : "Show top 3 dimensions ↑"
                      : isId
                        ? "Lihat semua 12 dimensi →"
                        : "View all 12 dimensions →"}
                  </button>
                </div>
              </motion.section>
            ) : null}

            {activeTab === "pohon" ? (
              <motion.section
                key="desk-tab-pohon"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_UI }}
                className="flex flex-col gap-4"
              >
                <div className="grid grid-cols-3 items-stretch gap-4">
                  {top3Trees.map((entry, idx) => {
                    const t = TREE_MAP[entry.treeId];
                    return (
                      <button
                        key={entry.treeId}
                        type="button"
                        onClick={() => setSpecimenTreeId(entry.treeId)}
                        className={`flex items-center gap-4 rounded-xl bg-light-surface p-4 text-left transition-[translate,border-color] duration-120 hover:-translate-y-0.5 ${
                          idx === 0
                            ? "border-2 border-light-primary"
                            : "border border-light-outline-variant hover:border-light-primary/60"
                        }`}
                      >
                        <img
                          src={TREE_IMAGE_MAP[t.id]}
                          alt={t.treeName[locale]}
                          className="h-16 w-16 shrink-0 rounded-lg border border-light-outline-variant bg-tunas-cream object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-semibold ${
                                idx === 0
                                  ? "text-light-primary"
                                  : "text-light-on-surface-variant"
                              }`}
                            >
                              #{idx + 1} {isId ? "Terdekat" : "Closest"}
                            </span>
                            <span
                              className={`font-mono text-xs font-bold tabular-nums ${
                                idx === 0
                                  ? "text-light-primary"
                                  : "text-light-on-surface"
                              }`}
                            >
                              {entry.percentage}%
                            </span>
                          </div>
                          <h3 className="mt-0.5 truncate text-base font-semibold text-light-on-surface">
                            {t.treeName[locale]}
                          </h3>
                          <p className="truncate text-xs text-light-on-surface-variant">
                            {t.profession[locale]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
                  <button
                    type="button"
                    aria-expanded={expandOtherTrees}
                    onClick={() => setExpandOtherTrees((v) => !v)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="text-xs font-semibold text-light-on-surface">
                      {isId
                        ? `Lihat 13 pohon lainnya (${highestOtherPct}% → ${lowestOtherPct}%)`
                        : `View remaining 13 trees (${highestOtherPct}% → ${lowestOtherPct}%)`}
                    </span>
                    <span
                      className={`transition-transform duration-160 ${
                        expandOtherTrees ? "rotate-180" : ""
                      }`}
                    >
                      <Icon name="expand_more" size={18} />
                    </span>
                  </button>

                  <div
                    className="legit-accordion"
                    data-open={expandOtherTrees ? "true" : "false"}
                  >
                    <div>
                      <div className="mt-3 grid grid-cols-3 gap-x-8 gap-y-2 border-t border-light-outline-variant pt-4">
                        {other13Trees.map((entry, idx) => {
                          const t = TREE_MAP[entry.treeId];
                          return (
                            <button
                              key={entry.treeId}
                              type="button"
                              onClick={() => setSpecimenTreeId(entry.treeId)}
                              className="flex items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition-[background-color] duration-120 hover:bg-white"
                            >
                              <span className="truncate text-light-on-surface">
                                {idx + 4}. {t.treeName[locale].replace(/^Pohon\s+/i, "")} ·{" "}
                                <span className="text-light-on-surface-variant">
                                  {t.shortHubLabel[locale]}
                                </span>
                              </span>
                              <span className="font-mono font-semibold text-light-on-surface tabular-nums">
                                {entry.percentage}%
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>
            ) : null}

            {activeTab === "peluang" ? (
              <motion.section
                key="desk-tab-peluang"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_UI }}
                className="flex flex-col gap-6"
              >
                <div className="grid grid-cols-2 gap-4">
                  <article className="flex items-start gap-3 rounded-xl bg-light-tertiary-container p-5 text-light-on-tertiary-container">
                    <Icon name="bolt" size={18} className="mt-0.5 shrink-0" />
                    <div>
                      <h3 className="text-sm font-semibold">
                        {isId ? "Perlu Diasah" : "Watch-Outs"}
                      </h3>
                      <p className="pt-1 text-xs leading-relaxed">
                        {primaryTree.watchOuts[locale].join(" · ")}
                      </p>
                    </div>
                  </article>
                  <article className="flex items-start gap-3 rounded-xl bg-light-surface-variant p-5 text-light-on-surface-variant">
                    <Icon
                      name="eco"
                      size={18}
                      className="mt-0.5 shrink-0 text-light-primary"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-light-on-surface">
                        {isId ? "Perlu Ditumbuhkan" : "Care Tips"}
                      </h3>
                      <p className="pt-1 text-xs leading-relaxed">
                        {primaryTree.careTips[locale].join(" · ")}
                      </p>
                    </div>
                  </article>
                </div>

                <p className="text-sm text-light-on-surface-variant">
                  {isId
                    ? `Rumpun ${PARENT_CLUSTER_LABELS[savedResult.parentClusterId].id} tampil lebih dulu.`
                    : `${PARENT_CLUSTER_LABELS[savedResult.parentClusterId].en} comes first.`}
                </p>

                <div className="relative overflow-hidden rounded-3xl">
                  <div className="grid grid-cols-3 items-stretch gap-4">
                    {matchedOpportunities.map((op, idx) => (
                        <article
                          key={op.id}
                          className="flex flex-col overflow-hidden rounded-3xl border border-light-outline-variant bg-light-surface shadow-xs"
                        >
                          <div className="relative h-40 w-full overflow-hidden bg-tunas-cream">
                            <img
                              src={getOpportunityImage(op.category, idx)}
                              alt={op.title[locale]}
                              className="h-full w-full object-cover object-center"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-light-surface via-light-surface/75 to-transparent"
                            />
                            <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-1.5">
                              <span className="inline-flex items-center rounded-full border border-white/20 bg-light-on-surface/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                                {op.category === "competition"
                                  ? "Lomba"
                                  : op.category === "certification"
                                    ? "Sertifikasi"
                                    : "Event"}
                              </span>
                              <PathTag
                                onPath={op.tracks.includes(savedResult.parentClusterId)}
                                isId={isId}
                              />
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col gap-1.5 bg-light-surface px-5 pb-16 pt-1">
                            <h3 className="font-display text-[19px] font-semibold leading-snug text-light-on-surface">
                              {op.title[locale]}
                            </h3>
                            <p className="text-xs text-light-on-surface-variant">
                              {isId ? "Tenggat" : "Due"} {op.deadline} · {op.organizer}
                            </p>
                            <p className="line-clamp-2 text-xs text-light-on-surface-variant/85">
                              {op.summary[locale]}
                            </p>
                          </div>
                        </article>
                    ))}
                  </div>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-light-background via-light-background/90 to-transparent px-6 pb-5 pt-14 backdrop-blur-[3px]">
                    <Link
                      href="/dashboard?tab=peluang"
                      className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-light-primary/95 px-6 py-3 text-sm font-semibold text-white shadow-md backdrop-blur-md transition-[background-color] duration-120 hover:bg-light-primary-container"
                    >
                      <span>{isId ? "Lihat Selengkapnya" : "Explore All in Dashboard"}</span>
                      <Icon name="arrow_forward" size={15} />
                    </Link>
                  </div>
                </div>
              </motion.section>
            ) : null}
          </AnimatePresence>

          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant pt-5 text-xs text-light-on-surface-variant">
            <span>
              {isId
                ? "Alat refleksi minat berbasis literatur · Bukan diagnosis psikologis klinis."
                : "Literature-based career reflection tool · Not a clinical psychological diagnosis."}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-white px-4 py-1.5 text-xs font-medium text-light-on-surface hover:bg-light-surface-container-low"
              >
                <Icon name={copiedNotice ? "check" : "copy"} size={13} />
                {copiedNotice
                  ? isId
                    ? "Disalin!"
                    : "Copied!"
                  : isId
                    ? "Salin Ringkasan"
                    : "Copy Summary"}
              </button>
              <Link
                href="/pro"
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-white px-4 py-1.5 text-xs font-medium text-light-on-surface hover:bg-light-surface-container-low"
              >
                {isId ? "Kurikulum Pohon Pro" : "Pohon Pro Curriculum"}
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-light-primary-container"
              >
                {isId ? "Masuk ke Dashboard" : "Go to Dashboard"}
                <Icon name="arrow_forward" size={13} />
              </Link>
            </div>
          </footer>
        </div>
      </div>

      {/* Interactive Specimen Detail Modal for any of the 16 Trees */}
      <Modal
        open={Boolean(specimenTree)}
        onClose={() => setSpecimenTreeId(null)}
        badge={
          specimenTree
            ? `#${specimenTree.plateNumber} · ${
                PARENT_CLUSTER_LABELS[specimenTree.parentCluster][locale]
              }${specimenRank ? ` · ${specimenRank.percentage}%` : ""}`
            : undefined
        }
        title={specimenTree?.treeName[locale]}
        maxWidthClass="max-w-xl"
      >
        {specimenTree ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <TreeVisual
                treeId={specimenTree.id}
                alt={specimenTree.treeName[locale]}
                variant="medallion"
                sizeClass="h-24 w-24 shrink-0"
              />
              <div>
                <p className="text-sm font-semibold text-light-primary">
                  {specimenTree.profession[locale]}
                </p>
                <p className="font-serif-accent text-xs italic text-light-outline">
                  {specimenTree.scientificName}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-light-on-surface-variant">
                  {specimenTree.meaning[locale]}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[16px] bg-light-surface-container-low p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-light-primary">
                  {isId ? "Kekuatan" : "Strengths"}
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-light-on-surface">
                  {specimenTree.strengths[locale].map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[16px] bg-light-surface-container-low p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-light-tertiary">
                  {isId ? "Langkah Awal" : "Care Tips"}
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-light-on-surface">
                  {specimenTree.careTips[locale].map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant">
                {isId ? "2 Pohon Tetangga Terdekat" : "2 Closest Neighbor Trees"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {specimenTree.neighbors.map((neighborId) => {
                  const n = TREE_MAP[neighborId];
                  return (
                    <button
                      key={neighborId}
                      type="button"
                      onClick={() => setSpecimenTreeId(neighborId)}
                      className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-white px-3 py-1.5 text-xs font-medium text-light-on-surface transition-[border-color] duration-120 hover:border-light-primary"
                    >
                      <TreeVisual
                        treeId={n.id}
                        alt={n.treeName[locale]}
                        variant="thumb"
                        sizeClass="h-6 w-6"
                      />
                      <span>{n.treeName[locale]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
