"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { gridCell, SlidingThumb } from "@/components/motion/SlidingThumb";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import {
  ExampleOpportunities,
  PremiumOffer,
  TopThreeList,
  TreeMap,
  TreeSwitch,
} from "@/components/result/ResultParts";
import { ClosenessTag } from "@/components/report/ReportCards";
import { TreeVisual } from "@/components/ui/TreeVisual";
import { useApp } from "@/context/AppContext";
import {
  DIMENSION_LABELS,
  PARENT_CLUSTER_LABELS,
  TREE_MAP,
} from "@/data/trees";
import { EASE_TREE, EASE_UI } from "@/lib/motion";
import { pickExamples, topThree } from "@/lib/topThree";
import type { TreeId } from "@/types/legit";

type ReportTab = "ringkasan" | "pohon" | "peluang";

const TAB_ORDER: ReportTab[] = ["ringkasan", "pohon", "peluang"];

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
  const [specimenTreeId, setSpecimenTreeId] = useState<TreeId | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [retryingSync, setRetryingSync] = useState(false);

  /** Which of the three professions the detail cards describe. */
  const [focusTreeId, setFocusTreeId] = useState<TreeId | null>(null);

  const top3 = useMemo(() => (savedResult ? topThree(savedResult) : []), [savedResult]);

  const sortedDimensions = useMemo(() => {
    if (!savedResult) return [];
    return [...savedResult.dimensionScores].sort((a, b) => b.score - a.score);
  }, [savedResult]);

  const examples = useMemo(
    () => (savedResult && todayDate ? pickExamples(opportunities, savedResult, todayDate) : []),
    [opportunities, savedResult, todayDate]
  );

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
    if (!savedResult) return;
    const topDimNames = savedResult.topDimensions
      .map((code) => DIMENSION_LABELS[code][locale])
      .join(", ");
    const professions = top3.map(({ tree }) => tree.profession[locale]).join(", ");
    const text = isId
      ? `Tiga profesi hukum yang dekat denganku di Legit: ${professions}.\n3 kekuatan utama: ${topDimNames}.\nCoba gratis di Legit (Pohon Karier Hukum Indonesia).`
      : `Three legal professions close to me on Legit: ${professions}.\nTop 3 strengths: ${topDimNames}.\nTry it free on Legit.`;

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
  if (hydrated && !savedResult) {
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
              ? "Selesaikan 45 skenario singkat (~12 menit) untuk melihat tiga profesi yang dekat denganmu, peta 16 profesi hukum, dan contoh peluang."
              : "Complete the 45-scenario reflection (~12 min) to see the three professions close to you, the 16-profession map, and example opportunities."}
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

  if (!savedResult) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-tunas-cream text-sm text-light-on-surface-variant">
        {isId ? "Memuat laporan Pohon Karier..." : "Loading Career Tree report..."}
      </div>
    );
  }

  const focus = (top3.find(({ tree }) => tree.id === focusTreeId) ?? top3[0]).tree;

  const visibleDims = expandAllDims
    ? sortedDimensions
    : sortedDimensions.slice(0, 5);
  const topDim = sortedDimensions[0];
  const topDimPct = topDim ? Math.round((topDim.score / 5) * 100) : 85;

  const specimenTree = specimenTreeId ? TREE_MAP[specimenTreeId] : null;
  const specimenCloseness = top3.find(({ tree }) => tree.id === specimenTreeId)?.closeness;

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
                    ? "Tiga profesi yang dekat denganmu adalah..."
                    : "Three professions close to you are..."}
                </h2>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* =====================================================================
          MOBILE LAYOUT (< md): three equal professions, then the tabbed report
         ===================================================================== */}
      <div className="md:hidden">
        {/* 1. Opening Fold */}
        <section
          key={`mob-${revealKey}`}
          className="editorial-grid-bg flex min-h-screen flex-col overflow-hidden border-b border-light-outline-variant bg-tunas-cream px-5 pt-5"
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

          <div className="flex flex-1 flex-col justify-center gap-5 py-6">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-[32px] font-semibold leading-tight tracking-tight text-light-primary text-balance">
                {isId ? "Tiga profesi yang dekat denganmu" : "Three professions close to you"}
              </h1>
              <p className="text-xs leading-relaxed text-light-on-surface-variant">
                {isId
                  ? "Ketiganya setara. Urutannya mengikuti nomor pohon, bukan peringkat."
                  : "All three stand as equals. The order follows the tree numbers, not a ranking."}
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: EASE_TREE }}
            >
              <TopThreeList entries={top3} onOpen={setSpecimenTreeId} locale={locale} />
            </motion.div>

            <a
              href="#penjelasan-pohon-mobile"
              className="inline-flex items-center gap-1.5 self-start rounded-full bg-light-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs"
            >
              <span>{isId ? "Lihat Statistik & Penjelasan" : "Explore Stats"}</span>
              <Icon name="arrow_downward" size={14} />
            </a>
          </div>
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
                <TreeSwitch
                  entries={top3}
                  selected={focus.id}
                  onSelect={setFocusTreeId}
                  locale={locale}
                />
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-secondary">
                    {isId
                      ? `Tentang ${focus.treeName.id}`
                      : `About ${focus.treeName.en}`}
                  </span>
                  <h2 className="font-display text-2xl font-semibold leading-snug text-light-on-surface">
                    {focus.oneLineRole[locale]}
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
                      {isId ? "Dimensi Terkuat" : "Top Dimension"}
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
                    {focus.careerPath[locale].map((step) => (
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
                className="flex flex-col gap-4"
              >
                <TreeMap entries={top3} onOpen={setSpecimenTreeId} locale={locale} />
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

                  <TreeSwitch
                    entries={top3}
                    selected={focus.id}
                    onSelect={setFocusTreeId}
                    locale={locale}
                  />

                  <div className="flex items-start gap-3">
                    <span className="shrink-0 pt-0.5 font-mono text-xs font-bold text-light-primary tabular-nums">
                      01
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-light-on-surface">
                        {isId ? "Perlu Diasah Lebih Tajam" : "Watch-Outs"}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-light-on-surface-variant">
                        {focus.watchOuts[locale].join(" · ")}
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
                        {focus.careTips[locale].join(" · ")}
                      </p>
                    </div>
                  </div>
                </div>

                <ExampleOpportunities examples={examples} locale={locale} />
              </motion.div>
            ) : null}
          </AnimatePresence>

          <PremiumOffer locale={locale} preview={currentUser?.role === "admin"} />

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
          DESKTOP LAYOUT (>= md): three equal professions, then the tabbed report
         ===================================================================== */}
      <div className="hidden md:block">
        {/* 1. Opening Fold */}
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

          <div
            key={`desk-${revealKey}`}
            className="mx-auto flex w-full max-w-5xl flex-col items-center gap-8 pb-4 pt-10"
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="font-display text-[44px] font-semibold leading-tight tracking-tight text-light-primary text-balance">
                {isId ? "Tiga profesi yang dekat denganmu" : "Three professions close to you"}
              </h1>
              <p className="text-base text-light-on-surface-variant">
                {isId
                  ? "Ketiganya setara. Urutannya mengikuti nomor pohon, bukan peringkat."
                  : "All three stand as equals. The order follows the tree numbers, not a ranking."}
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: EASE_TREE }}
              className="w-full"
            >
              <TopThreeList entries={top3} onOpen={setSpecimenTreeId} locale={locale} />
            </motion.div>

            <a
              href="#laporan-ringkas"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-7 py-3 text-sm font-semibold text-white shadow-xs transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98]"
            >
              <span>{isId ? "Lihat Statistik & Penjelasan" : "Explore Stats & Breakdown"}</span>
              <Icon name="arrow_downward" size={15} />
            </a>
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
                  <TreeSwitch
                    entries={top3}
                    selected={focus.id}
                    onSelect={setFocusTreeId}
                    locale={locale}
                  />
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-light-secondary">
                      {isId
                        ? `Tentang ${focus.treeName.id}`
                        : `About ${focus.treeName.en}`}
                    </span>
                    <h2 className="font-display text-[26px] font-semibold leading-snug text-light-on-surface">
                      {focus.oneLineRole[locale]}
                    </h2>
                    <p className="pt-1 text-sm leading-relaxed text-light-on-surface-variant">
                      {isId
                        ? `Dari 45 skenario, jawabanmu paling kuat menonjolkan ${savedResult.topDimensions
                            .map((d) => DIMENSION_LABELS[d].id)
                            .join(", ")}. Kekuatan utama: ${focus.strengths.id.join(
                            "; "
                          )}.`
                        : `Across 45 scenarios, your responses most strongly reflected ${savedResult.topDimensions
                            .map((d) => DIMENSION_LABELS[d].en)
                            .join(", ")}. Core strengths: ${focus.strengths.en.join(
                            "; "
                          )}.`}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
                    <span className="text-xs font-medium text-light-on-surface-variant">
                      {isId ? "Jalur Karier Formal" : "Formal Career Path"}
                    </span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {focus.careerPath[locale].map((step) => (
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
                      {isId ? "Dimensi Terkuat" : "Top Dimensions"}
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
                        ? "Tampilkan 5 dimensi teratas ↑"
                        : "Show top 5 dimensions ↑"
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
                <TreeMap entries={top3} onOpen={setSpecimenTreeId} locale={locale} />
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
                <div className="max-w-md">
                  <TreeSwitch
                    entries={top3}
                    selected={focus.id}
                    onSelect={setFocusTreeId}
                    locale={locale}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <article className="flex items-start gap-3 rounded-xl bg-light-tertiary-container p-5 text-light-on-tertiary-container">
                    <Icon name="bolt" size={18} className="mt-0.5 shrink-0" />
                    <div>
                      <h3 className="text-sm font-semibold">
                        {isId ? "Perlu Diasah" : "Watch-Outs"}
                      </h3>
                      <p className="pt-1 text-xs leading-relaxed">
                        {focus.watchOuts[locale].join(" · ")}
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
                        {focus.careTips[locale].join(" · ")}
                      </p>
                    </div>
                  </article>
                </div>

                <ExampleOpportunities examples={examples} locale={locale} />
              </motion.section>
            ) : null}
          </AnimatePresence>

          <PremiumOffer locale={locale} preview={currentUser?.role === "admin"} />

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
              }`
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
                {specimenCloseness ? <ClosenessTag label={specimenCloseness[locale]} /> : null}
                <p className="mt-1 text-sm font-semibold text-light-primary">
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
