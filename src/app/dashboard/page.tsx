"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  DashboardBanner,
  type DashboardTab,
} from "@/components/dashboard/DashboardBanner";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { useApp } from "@/context/AppContext";
import {
  PARENT_CLUSTER_LABELS,
  TREE_MAP,
} from "@/data/trees";
import { getOpportunityImage, TREE_IMAGE_MAP } from "@/lib/treeImages";
import { EASE_UI } from "@/lib/motion";
import type {
  OpportunityCategory,
  OpportunityListing,
  TrackId,
} from "@/types/legit";

function getCategoryLabel(cat: OpportunityCategory, locale: "id" | "en") {
  if (locale === "en") {
    return cat === "competition"
      ? "Competition"
      : cat === "certification"
        ? "Certification"
        : "Event";
  }
  return cat === "competition"
    ? "Lomba"
    : cat === "certification"
      ? "Sertifikasi"
      : "Event";
}

function getOpportunityMatchPct(
  op: OpportunityListing,
  clusterId: TrackId | undefined,
  index: number
) {
  const base = clusterId && op.tracks.includes(clusterId) ? 89 : 76;
  return Math.max(68, base - index * 3);
}

function DashboardPageInner() {
  const searchParams = useSearchParams();
  const {
    hydrated,
    locale,
    setLocale,
    currentUser,
    savedResult,
    quizDraft,
    opportunities,
    todayDate,
    todos,
    toggleTodo,
    addTodo,
    removeTodo,
  } = useApp();
  const isId = locale === "id";

  const initialTab: DashboardTab =
    searchParams.get("tab") === "peluang" ? "opportunities" : "summary";
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [tableFilter, setTableFilter] = useState<"all" | OpportunityCategory>("all");
  const [peluangFilter, setPeluangFilter] = useState<"all" | OpportunityCategory>("all");
  const [selectedOpp, setSelectedOpp] = useState<OpportunityListing | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [showAddTodo, setShowAddTodo] = useState(false);

  const primaryTree = savedResult ? TREE_MAP[savedResult.primaryTreeId] : null;
  const primaryMatch = savedResult?.ranking[0]?.percentage ?? 0;
  const draftCount = quizDraft ? Object.keys(quizDraft.answers).length : 0;
  const today = todayDate || "2026-01-01";

  const activeOpportunities = useMemo(() => {
    const open = opportunities
      .filter((op) => !op.isArchived && op.deadline >= today)
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
    if (!savedResult) return open;
    const matched = open.filter((op) =>
      op.tracks.includes(savedResult.parentClusterId)
    );
    const others = open.filter(
      (op) => !op.tracks.includes(savedResult.parentClusterId)
    );
    return [...matched, ...others];
  }, [opportunities, savedResult, today]);

  const tableRows = useMemo(() => {
    if (tableFilter === "all") return activeOpportunities.slice(0, 5);
    return activeOpportunities
      .filter((op) => op.category === tableFilter)
      .slice(0, 5);
  }, [activeOpportunities, tableFilter]);

  const peluangCards = useMemo(() => {
    if (peluangFilter === "all") return activeOpportunities;
    return activeOpportunities.filter((op) => op.category === peluangFilter);
  }, [activeOpportunities, peluangFilter]);

  const completedTodoCount = todos.filter((t) => t.completed).length;
  const growthFraction = primaryTree
    ? 1
    : Math.max(draftCount / 45, 0.14);

  const topOpp = activeOpportunities[0] ?? null;
  const topOppMatch = topOpp
    ? getOpportunityMatchPct(topOpp, savedResult?.parentClusterId, 0)
    : 84;

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;
    addTodo(
      newTodoTitle.trim(),
      isId ? "Target Pribadi" : "Personal Goal",
      isId ? "Minggu ini" : "This week"
    );
    setNewTodoTitle("");
    setShowAddTodo(false);
  };

  // Unauthenticated gate (no landing navbar — clean focused botanical card)
  if (hydrated && !currentUser) {
    return (
      <div className="legit-route-enter flex min-h-screen flex-col items-center justify-center bg-light-surface-container-low px-4 py-12 text-center">
        <div className="w-full max-w-md rounded-3xl border border-light-outline-variant bg-gradient-to-b from-tunas-cream via-white to-white p-8 shadow-lg">
          <img
            src="/images/tunas-hero.png"
            alt="Tunas"
            className="mx-auto h-20 w-20 object-contain"
          />
          <h1 className="mt-4 font-display text-[30px] font-semibold text-light-on-surface">
            {isId ? "Masuk ke Dashboard Pohon Karier" : "Sign in to your Dashboard"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-light-on-surface-variant">
            {isId
              ? "Simpan hasil 16 Pohon Karier, kelola checklist berkas lomba, dan pantau peluang hukum pilihan Tunas."
              : "Save your 16 Career Tree results, manage checklists, and explore Tunas-curated legal opportunities."}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/auth?next=/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-white transition-[background-color] duration-120 hover:bg-light-primary-container"
            >
              {isId ? "Masuk atau Daftar Gratis" : "Sign In or Register Free"}
              <Icon name="arrow_forward" size={16} />
            </Link>
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-full border border-light-outline-variant bg-white px-5 py-2.5 text-sm font-medium text-light-on-surface-variant hover:bg-light-surface-container-low"
            >
              {isId ? "Kembali ke Beranda" : "Back Home"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-surface-container-low text-sm text-light-on-surface-variant">
        {isId ? "Memuat dashboard..." : "Loading dashboard..."}
      </div>
    );
  }

  return (
    <div className="legit-route-enter flex min-h-screen flex-col bg-light-surface-container-low">
      {/* Stitch 04 Full-Bleed Sunlit Botanical Banner (NO landing navbar above!) */}
      <DashboardBanner
        user={currentUser}
        locale={locale}
        onToggleLocale={() => setLocale(isId ? "en" : "id")}
        savedResult={savedResult}
        quizDraft={quizDraft}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Dashboard Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-7 sm:px-6">
        <AnimatePresence mode="wait">
          {/* TAB 1: RINGKASAN (Exact Stitch 04 3-Column Bento + Curated Table) */}
          {activeTab === "summary" ? (
            <motion.div
              key="dash-summary"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: EASE_UI }}
              className="flex flex-col gap-5"
            >
              {/* 3-Column Crisp Bento Row */}
              <section
                aria-label="Ringkasan progres utama"
                className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3"
              >
                {/* Card 1: Pohon Karier Utama */}
                <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-light-on-surface-variant">
                      <Icon name="forest" size={16} className="text-light-primary" />
                      <span className="text-xs font-semibold">
                        {isId ? "Pohon Karier Utama" : "Primary Career Tree"}
                      </span>
                    </div>
                    <span className="text-xs text-light-on-surface-variant">
                      {primaryTree
                        ? isId
                          ? "Tahap Daun"
                          : "Leaves Stage"
                        : draftCount >= 16
                          ? isId
                            ? "Tahap Batang"
                            : "Trunk Stage"
                          : isId
                            ? "Tahap Tunas"
                            : "Sprout Stage"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-[38px] font-semibold leading-none text-light-on-surface tabular-nums">
                        {primaryTree
                          ? `${primaryMatch}%`
                          : `${Math.round((draftCount / 45) * 100)}%`}
                      </span>
                      <span className="rounded-full bg-light-surface-variant px-2.5 py-0.5 text-xs font-semibold text-light-primary">
                        {primaryTree
                          ? isId
                            ? "Cocok"
                            : "Match"
                          : isId
                            ? "Progres"
                            : "Progress"}
                      </span>
                    </div>
                    <img
                      src={
                        primaryTree
                          ? TREE_IMAGE_MAP[primaryTree.id]
                          : "/images/tunas-reading.png"
                      }
                      alt={primaryTree ? primaryTree.treeName[locale] : "Tunas"}
                      className="h-12 w-12 shrink-0 rounded-full border border-light-outline-variant bg-tunas-cream object-cover"
                    />
                  </div>

                  {/* Crisp 3-Stage Growth Track: Tunas -> Batang -> Daun (composite scaleX) */}
                  <div className="flex flex-col gap-2">
                    <div className="h-3.5 w-full overflow-hidden rounded-full bg-light-surface-container-high p-0.5">
                      <div
                        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-light-inverse-primary via-tunas-leaf to-light-primary transition-[transform] duration-300"
                        style={{ transform: `scaleX(${growthFraction})` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-light-on-surface-variant">
                      <span className={growthFraction >= 0.1 ? "font-semibold text-light-primary" : ""}>
                        Tunas
                      </span>
                      <span className={growthFraction >= 0.45 ? "font-semibold text-light-primary" : ""}>
                        Batang
                      </span>
                      <span className={growthFraction >= 0.9 ? "font-semibold text-light-primary" : ""}>
                        Daun
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-light-outline-variant/50 pt-3">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-[11px] text-light-on-surface-variant">
                          {isId ? "Pohon" : "Tree"}
                        </p>
                        <p className="truncate text-sm font-semibold text-light-on-surface">
                          {primaryTree
                            ? primaryTree.treeName[locale].replace(/^Pohon\s+/i, "")
                            : isId
                              ? "Benih"
                              : "Seed"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-light-on-surface-variant">
                          {isId ? "Jalur" : "Cluster"}
                        </p>
                        <p className="truncate text-sm font-semibold text-light-on-surface">
                          {primaryTree
                            ? primaryTree.shortHubLabel[locale]
                            : "—"}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={primaryTree ? "/result" : "/quiz?resume=1"}
                      className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-[transform,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
                    >
                      <span>
                        {primaryTree
                          ? isId
                            ? "Lanjutkan Progres"
                            : "Continue Progress"
                          : isId
                            ? "Lanjutkan Progres"
                            : "Continue Progress"}
                      </span>
                      <Icon name="arrow_forward" size={13} />
                    </Link>
                  </div>
                </article>

                {/* Card 2: To-Do Peluang Terdaftar */}
                <article className="flex h-full flex-col justify-between gap-3 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-light-on-surface-variant">
                      <Icon name="checklist" size={16} className="text-light-primary" />
                      <span className="text-xs font-semibold">
                        {isId ? "To-Do Peluang Terdaftar" : "Registered To-Dos"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-light-primary tabular-nums">
                        {completedTodoCount} / {todos.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAddTodo((v) => !v)}
                        aria-label={isId ? "Tambah To-Do" : "Add To-Do"}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-primary hover:bg-light-surface-variant"
                      >
                        <Icon name={showAddTodo ? "close" : "add"} size={13} />
                      </button>
                    </div>
                  </div>

                  {showAddTodo ? (
                    <form onSubmit={handleAddTodo} className="flex gap-1.5">
                      <input
                        type="text"
                        value={newTodoTitle}
                        onChange={(e) => setNewTodoTitle(e.target.value)}
                        placeholder={isId ? "Tulis target baru..." : "New task..."}
                        className="min-w-0 flex-1 rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-xs focus:border-light-primary focus:bg-white focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-light-primary px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        {isId ? "Simpan" : "Add"}
                      </button>
                    </form>
                  ) : null}

                  <div className="flex flex-1 flex-col gap-2">
                    {todos.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="group flex items-start justify-between gap-2 rounded-lg bg-light-surface-container-low p-2.5 transition-[background-color] duration-120 hover:bg-light-surface-container"
                      >
                        <label className="flex flex-1 cursor-pointer items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleTodo(item.id)}
                            className="mt-0.5 h-4 w-4 rounded border-light-outline accent-light-primary"
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-medium leading-snug ${
                                item.completed
                                  ? "text-light-on-surface-variant line-through"
                                  : "text-light-on-surface"
                              }`}
                            >
                              {item.title}
                            </p>
                            <p
                              className={`mt-0.5 text-[11px] ${
                                item.completed
                                  ? "text-light-outline"
                                  : "text-light-secondary"
                              }`}
                            >
                              {item.subtitle} · {item.dueLabel}
                            </p>
                          </div>
                        </label>
                        <button
                          type="button"
                          onClick={() => removeTodo(item.id)}
                          aria-label="Hapus item"
                          className="rounded p-1 text-light-outline opacity-0 transition-opacity duration-120 hover:text-light-error group-hover:opacity-100"
                        >
                          <Icon name="delete" size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </article>

                {/* Card 3: Peluang Terdekat (Exact Stitch Rising Bars + 3-Col Inset Pill) */}
                <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-light-on-surface-variant">
                      <Icon name="workspace_premium" size={16} className="text-light-primary" />
                      <span className="text-xs font-semibold">
                        {isId ? "Peluang Terdekat" : "Nearest Opportunity"}
                      </span>
                    </div>
                    <span className="text-xs text-light-on-surface-variant tabular-nums">
                      {activeOpportunities.length}{" "}
                      {isId ? "Terkurasi" : "Curated"}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-4">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-[38px] font-semibold leading-none text-light-on-surface tabular-nums">
                          {topOppMatch}%
                        </span>
                        <span className="rounded-full bg-light-surface-variant px-2 py-0.5 text-xs font-semibold text-light-primary">
                          {isId ? "Tinggi" : "High"}
                        </span>
                      </div>
                      <span className="text-xs text-light-on-surface-variant">
                        {isId
                          ? "Kecocokan terbaik minggu ini"
                          : "Best match this week"}
                      </span>
                    </div>

                    {/* 5 Rising Fresh Green Bars (Exact Stitch 04 Card 3) */}
                    <div className="flex h-14 items-end gap-1.5" aria-hidden="true">
                      <div className="h-5 w-2.5 rounded-t-xs bg-light-surface-container-highest" />
                      <div className="h-7 w-2.5 rounded-t-xs bg-light-surface-container-highest" />
                      <div className="h-9 w-2.5 rounded-t-xs bg-light-inverse-primary" />
                      <div className="h-12 w-2.5 rounded-t-xs bg-tunas-leaf" />
                      <div className="h-14 w-2.5 rounded-t-xs bg-light-primary" />
                    </div>
                  </div>

                  {/* Recommended Best-Fit Opportunity Card -> redirects straight to Peluang tab */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("opportunities")}
                    className="group flex w-full items-center justify-between gap-3 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low p-3.5 text-left transition-[border-color,background-color] duration-120 hover:border-light-primary hover:bg-tunas-cream/55"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[10.5px] font-medium uppercase tracking-wider text-light-primary">
                        {isId ? "Rekomendasi Paling Cocok" : "Top Recommended Match"}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-light-on-surface">
                        {topOpp ? topOpp.title[locale] : "—"}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-light-on-surface-variant">
                        {topOpp
                          ? `${topOpp.organizer} · ${isId ? "Tutup" : "Due"} ${topOpp.deadline.slice(5)}`
                          : "—"}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-light-primary px-3 py-1.5 text-[11px] font-semibold text-white transition-[background-color] duration-120 group-hover:bg-light-primary-container">
                      <span>{isId ? "Peluang" : "Explore"}</span>
                      <Icon name="arrow_forward" size={12} />
                    </span>
                  </button>
                </article>
              </section>

              {/* Bottom Crucial Table: Peluang Terkurasi Untukmu (Exact Stitch 04) */}
              <section
                aria-label="Daftar peluang terkurasi"
                className="flex flex-col gap-4 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-[24px] font-semibold text-light-on-surface">
                    {isId ? "Peluang Terkurasi Untukmu" : "Curated Opportunities for You"}
                  </h2>

                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label="Filter kategori peluang"
                  >
                    {(
                      [
                        { id: "all", label: isId ? "Semua" : "All" },
                        { id: "competition", label: isId ? "Lomba" : "Competition" },
                        { id: "certification", label: isId ? "Sertifikasi" : "Certification" },
                        { id: "event", label: "Event" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTableFilter(f.id)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-[background-color,color,border-color] duration-120 ${
                          tableFilter === f.id
                            ? "bg-light-primary text-white"
                            : "border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-light-surface-container-low text-xs font-semibold text-light-on-surface-variant">
                        <th className="rounded-l-lg px-4 py-3" scope="col">
                          {isId ? "Program" : "Program"}
                        </th>
                        <th className="px-4 py-3" scope="col">
                          {isId ? "Kategori" : "Category"}
                        </th>
                        <th className="px-4 py-3" scope="col">
                          {isId ? "Kecocokan" : "Match"}
                        </th>
                        <th className="px-4 py-3" scope="col">
                          {isId ? "Batas Waktu" : "Deadline"}
                        </th>
                        <th className="rounded-r-lg px-4 py-3 text-right" scope="col">
                          {isId ? "Aksi" : "Action"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/50">
                      {tableRows.map((op, idx) => {
                        const pct = getOpportunityMatchPct(
                          op,
                          savedResult?.parentClusterId,
                          idx
                        );
                        return (
                          <tr key={op.id} className="hover:bg-light-surface-container-low/60">
                            <td className="px-4 py-3.5">
                              <p className="text-sm font-semibold text-light-on-surface">
                                {op.title[locale]}
                              </p>
                              <p className="text-xs text-light-outline">
                                {op.organizer}
                              </p>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="rounded-full bg-light-surface-variant px-2.5 py-1 text-xs font-medium text-light-on-surface-variant">
                                {getCategoryLabel(op.category, locale)}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="font-mono text-xs font-semibold text-light-primary tabular-nums">
                                {pct}%
                              </span>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs text-light-on-surface-variant tabular-nums">
                              {op.deadline}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedOpp(op)}
                                className="rounded-full border border-light-outline-variant px-4 py-1.5 text-xs font-semibold text-light-on-surface transition-[border-color] duration-120 hover:border-light-primary"
                              >
                                {isId ? "Lihat" : "View"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </motion.div>
          ) : (
            /* TAB 2: PELUANG (Exact Stitch 04 Tree Context Header + Section 4 Card Grid) */
            <motion.div
              key="dash-opportunities"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: EASE_UI }}
              className="flex flex-col gap-5"
            >
              {/* Tree Context Header */}
              <section className="flex flex-col justify-between gap-4 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs lg:flex-row lg:items-center">
                <div className="flex items-center gap-4">
                  <img
                    src={
                      primaryTree
                        ? TREE_IMAGE_MAP[primaryTree.id]
                        : "/images/tunas-reading.png"
                    }
                    alt={primaryTree ? primaryTree.treeName[locale] : "Tunas"}
                    className="h-16 w-16 shrink-0 rounded-xl border border-light-outline-variant bg-tunas-cream object-cover"
                  />
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-light-surface-variant px-2.5 py-0.5 font-mono text-xs font-semibold text-light-primary">
                        {primaryTree
                          ? `${primaryTree.treeName[locale]} · ${primaryMatch}%`
                          : isId
                            ? "Semua Pohon Karier"
                            : "All Career Trees"}
                      </span>
                      <span className="text-xs text-light-on-surface-variant tabular-nums">
                        {peluangCards.length}{" "}
                        {isId ? "Peluang Aktif" : "Active Opportunities"}
                      </span>
                    </div>
                    <h2 className="font-display text-[24px] font-semibold text-light-on-surface">
                      {isId
                        ? "Peluang Berdasarkan Pohon Kariermu"
                        : "Opportunities Matched to Your Tree"}
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      {primaryTree
                        ? isId
                          ? `Lomba, sertifikasi, dan event yang selaras dengan jalur ${primaryTree.profession.id}.`
                          : `Competitions, certifications, and events aligned with ${primaryTree.profession.en}.`
                        : isId
                          ? "Selesaikan 45 skenario untuk mengurutkan peluang berdasarkan kecocokan pohonmu."
                          : "Finish the 45 scenarios to rank opportunities by your tree fit."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "all", label: isId ? "Semua" : "All" },
                      { id: "competition", label: isId ? "Lomba" : "Competition" },
                      { id: "certification", label: isId ? "Sertifikasi" : "Certification" },
                      { id: "event", label: "Event" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPeluangFilter(f.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-[background-color,color,border-color] duration-120 ${
                        peluangFilter === f.id
                          ? "bg-light-primary text-white"
                          : "border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Tailored Opportunities 3-Col Card Grid (Section 4 Card Format + Match %) */}
              <section className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
                {peluangCards.map((op, idx) => {
                  const pct = getOpportunityMatchPct(
                    op,
                    savedResult?.parentClusterId,
                    idx
                  );
                  return (
                    <article
                      key={op.id}
                      className="flex h-full flex-col overflow-hidden rounded-3xl border border-light-outline-variant bg-light-surface shadow-xs"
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
                            {getCategoryLabel(op.category, locale)}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-light-primary px-2.5 py-1 font-mono text-[11px] font-semibold text-white tabular-nums shadow-xs">
                            {pct}% {isId ? "Cocok" : "Fit"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between gap-4 bg-light-surface px-5 pb-5 pt-1">
                        <div className="flex flex-col gap-1">
                          <h3 className="font-display text-[20px] font-semibold leading-snug text-light-on-surface">
                            {op.title[locale]}
                          </h3>
                          <p className="text-xs text-light-on-surface-variant">
                            {op.organizer} · {op.deadline}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedOpp(op)}
                            className={`rounded-full px-4 py-2 text-xs font-semibold transition-[background-color,border-color] duration-120 ${
                              idx === 0
                                ? "bg-light-primary text-white hover:bg-light-primary-container"
                                : "border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary"
                            }`}
                          >
                            {isId ? "Detail" : "Details"}
                          </button>
                          <span className="rounded-full border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-[11px] text-light-secondary tabular-nums">
                            {isId ? "Tutup" : "Due"} {op.deadline.slice(5)}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Minimal Dashboard Footer (no bloated marketing footer) */}
      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant/60 px-4 py-5 text-xs text-light-on-surface-variant sm:px-6">
        <span>
          {isId
            ? "Legit · Pohon Karier Hukum Indonesia (100% Gratis)"
            : "Legit · Indonesian Legal Career Tree (100% Free)"}
        </span>
        <div className="flex items-center gap-4">
          <Link href="/quiz" className="hover:text-light-primary">
            {isId ? "Kuesioner 45 Skenario" : "45-Scenario Quiz"}
          </Link>
          <Link href="/profil" className="hover:text-light-primary">
            {isId ? "Ganti Profil" : "Switch Profile"}
          </Link>
        </div>
      </footer>

      {/* Opportunity Detail Modal */}
      <Modal
        open={Boolean(selectedOpp)}
        onClose={() => setSelectedOpp(null)}
        badge={
          selectedOpp
            ? `${getCategoryLabel(selectedOpp.category, locale)} · ${selectedOpp.deadline}`
            : undefined
        }
        title={selectedOpp?.title[locale]}
        maxWidthClass="max-w-lg"
      >
        {selectedOpp ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container px-3 py-1 font-medium">
                <Icon name="school" size={13} />
                {selectedOpp.organizer}
              </span>
              <span className="rounded-full bg-tunas-cream px-3 py-1 font-mono text-[11px] text-light-tertiary">
                {selectedOpp.sourceType === "instagram" ? "Instagram" : "Website"}:{" "}
                {selectedOpp.sourceHandle}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-light-on-surface">
              {selectedOpp.summary[locale]}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {selectedOpp.tracks.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-light-surface-variant px-3 py-1 text-xs font-medium text-light-primary"
                >
                  {PARENT_CLUSTER_LABELS[t][locale]}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-light-outline-variant/60 pt-4">
              <button
                type="button"
                onClick={() => {
                  addTodo(
                    selectedOpp.title[locale],
                    selectedOpp.organizer,
                    selectedOpp.deadline
                  );
                  setSavedNoticeId(selectedOpp.id);
                  window.setTimeout(() => setSavedNoticeId(null), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-primary/40 bg-light-surface-variant/60 px-4 py-2 text-xs font-semibold text-light-primary hover:bg-light-surface-variant"
              >
                <Icon
                  name={savedNoticeId === selectedOpp.id ? "check" : "checklist"}
                  size={14}
                />
                {savedNoticeId === selectedOpp.id
                  ? isId
                    ? "Tersimpan di To-Do!"
                    : "Added to To-Do!"
                  : isId
                    ? "Simpan ke To-Do"
                    : "Add to To-Do"}
              </button>
              <a
                href={selectedOpp.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-white hover:bg-light-primary-container"
              >
                {isId ? "Pendaftaran Resmi" : "Official Registration"}
                <Icon name="external" size={13} />
              </a>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-light-surface-container-low text-sm text-light-on-surface-variant">
          Memuat...
        </div>
      }
    >
      <DashboardPageInner />
    </Suspense>
  );
}
