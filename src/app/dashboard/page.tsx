"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DashboardShell, type DashboardTab } from "@/components/dashboard/DashboardShell";
import { GoalsCard } from "@/components/dashboard/GoalsCard";
import { ProgressCard } from "@/components/dashboard/ProgressCard";
import { TunasDrawer } from "@/components/dashboard/TunasDrawer";
import { gridCell, SlidingThumb } from "@/components/motion/SlidingThumb";
import { MatchCard, REPORT_CARD, StrengthsCard } from "@/components/report/ReportCards";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { useApp } from "@/context/AppContext";
import { PARENT_CLUSTER_LABELS } from "@/data/trees";
import { CATEGORY_LABEL, formatDate, getDaysLeft } from "@/lib/opportunities";
import { isOnPath, topThree } from "@/lib/topThree";
import { getOpportunityImage } from "@/lib/treeImages";
import type { BilingualText, OpportunityCategory, OpportunityListing } from "@/types/legit";

const FILTERS: { id: OpportunityCategory | "all"; label: BilingualText }[] = [
  { id: "all", label: { id: "Semua", en: "All" } },
  { id: "competition", label: CATEGORY_LABEL.competition },
  { id: "certification", label: CATEGORY_LABEL.certification },
  { id: "event", label: CATEGORY_LABEL.event },
];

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
    addTodo,
  } = useApp();
  const isId = locale === "id";

  const [activeTab, setActiveTab] = useState<DashboardTab>(
    searchParams.get("tab") === "peluang" ? "opportunities" : "summary"
  );
  const [filter, setFilter] = useState<OpportunityCategory | "all">("all");
  const [selectedOpp, setSelectedOpp] = useState<OpportunityListing | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const openTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  /** One starting step for each of the three professions. */
  const nextSteps = savedResult
    ? topThree(savedResult).map(({ tree }) => ({ tree, tip: tree.careTips[locale][0] }))
    : [];

  /** Open listings: those that suit the student's three professions first, then by deadline. */
  const openOpportunities = useMemo(
    () =>
      opportunities
        .filter((op) => !op.isArchived && (!todayDate || op.deadline >= todayDate))
        .map((op) => ({
          ...op,
          onPath: Boolean(savedResult && isOnPath(op, savedResult)),
        }))
        .sort(
          (a, b) => Number(b.onPath) - Number(a.onPath) || a.deadline.localeCompare(b.deadline)
        ),
    [opportunities, savedResult, todayDate]
  );
  const visibleOpportunities = openOpportunities.filter(
    (op) => filter === "all" || op.category === filter
  );

  const deadlineLabel = (deadline: string) => {
    const days = todayDate ? getDaysLeft(deadline, todayDate) : null;
    if (days === null || days > 30) return formatDate(deadline, locale);
    if (days === 0) return isId ? "Hari ini" : "Today";
    if (isId) return `${days} hari lagi`;
    return days === 1 ? "1 day left" : `${days} days left`;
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

  const onPathChip = (
    <span className="rounded-full bg-light-surface-variant px-2.5 py-0.5 text-label-sm text-light-primary">
      {isId ? "Sejalur denganmu" : "On your path"}
    </span>
  );

  return (
    <>
      <DashboardShell
        locale={locale}
        onToggleLocale={() => setLocale(isId ? "en" : "id")}
        activeTab={activeTab}
        onTabChange={openTab}
        hasResult={Boolean(savedResult)}
      >
        {activeTab === "summary" ? (
          <>
            <header className="flex flex-col gap-1">
              <h1 className="font-display text-display-lg-mobile text-light-on-surface lg:text-display-md">
                {isId ? "Halo" : "Hi"}, {currentUser.name.split(" ")[0]}
              </h1>
              <p className="text-body-md text-light-on-surface-variant">
                {savedResult
                  ? isId
                    ? "Ini ringkasan laporanmu dan langkah yang bisa kamu ambil berikutnya."
                    : "Here's your report at a glance, and what you can do next."
                  : isId
                    ? "Selesaikan skenariomu untuk mengenal profesi yang dekat denganmu."
                    : "Finish your scenarios to meet the professions closest to you."}
              </p>
            </header>

            {savedResult ? (
              <>
                <MatchCard
                  result={savedResult}
                  locale={locale}
                  action={
                    <Link
                      href="/result"
                      className="mt-3 inline-flex items-center gap-2 rounded-full bg-tunas-cream px-5 py-2.5 text-label-lg text-light-primary transition-[scale,background-color] duration-120 hover:bg-white active:scale-[0.97]"
                    >
                      {isId ? "Laporan lengkap" : "Full report"}
                      <Icon name="arrow_forward" size={16} />
                    </Link>
                  }
                />
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <StrengthsCard result={savedResult} locale={locale} />
                  <article className={`flex flex-col gap-4 p-6 sm:p-7 ${REPORT_CARD}`}>
                    <div>
                      <h2 className="text-title-lg text-light-on-surface">
                        {isId ? "Langkah berikutnya" : "Next steps"}
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant">
                        {isId
                          ? "Satu langkah awal untuk tiap profesi"
                          : "One first step for each profession"}
                      </p>
                    </div>
                    <ul className="flex flex-col gap-3">
                      {nextSteps.map(({ tree, tip }) => {
                        const saved = todos.some((t) => t.title === tip);
                        return (
                          <li
                            key={tree.id}
                            className="flex items-center justify-between gap-4 rounded-md bg-light-surface-variant/60 px-4 py-3"
                          >
                            <span className="flex min-w-0 flex-col text-body-md text-light-on-surface">
                              <span className="text-label-sm text-light-on-surface-variant">
                                {tree.profession[locale]}
                              </span>
                              {tip}
                            </span>
                            <button
                              type="button"
                              disabled={saved}
                              onClick={() => addTodo(tip, tree.profession[locale], "")}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-light-primary/40 bg-light-surface px-3 py-1.5 text-label-sm text-light-primary transition-[scale,border-color,background-color] duration-120 hover:border-light-primary enabled:active:scale-[0.97] disabled:cursor-default disabled:border-transparent disabled:bg-transparent"
                            >
                              <Icon name={saved ? "check" : "add"} size={14} />
                              {saved ? (isId ? "Tersimpan" : "Saved") : isId ? "Target" : "Goal"}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                </div>
              </>
            ) : (
              <ProgressCard draft={quizDraft} locale={locale} />
            )}

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
              <GoalsCard />
              <article className={`flex flex-col gap-4 p-6 sm:p-7 ${REPORT_CARD}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-title-lg text-light-on-surface">
                    {isId ? "Peluang untukmu" : "Opportunities for you"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => openTab("opportunities")}
                    className="cursor-pointer text-label-lg text-light-primary underline-offset-4 hover:underline"
                  >
                    {isId ? "Lihat semua" : "See all"}
                  </button>
                </div>
                {openOpportunities.length === 0 ? (
                  <p className="py-4 text-body-md text-light-on-surface-variant">
                    {isId ? "Belum ada peluang yang dibuka." : "Nothing is open right now."}
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {openOpportunities.slice(0, 4).map((op) => (
                      <li key={op.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedOpp(op)}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-md border border-light-outline-variant px-4 py-3 text-left transition-[scale,border-color] duration-120 hover:border-light-primary active:scale-[0.99]"
                        >
                          <span className="flex min-w-0 flex-col items-start gap-1">
                            <span className="line-clamp-2 text-label-lg text-light-on-surface">
                              {op.title[locale]}
                            </span>
                            {op.onPath ? (
                              onPathChip
                            ) : (
                              <span className="text-label-sm text-light-on-surface-variant">
                                {CATEGORY_LABEL[op.category][locale]}
                              </span>
                            )}
                          </span>
                          <span className="shrink-0 font-mono text-label-sm text-light-secondary tabular-nums">
                            {deadlineLabel(op.deadline)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </div>
          </>
        ) : (
          <>
            <header className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-display text-display-lg-mobile text-light-on-surface lg:text-display-md">
                  {isId ? "Peluang" : "Opportunities"}
                </h1>
                <p className="text-body-md text-light-on-surface-variant">
                  {savedResult
                    ? isId
                      ? "Yang sejalur dengan tiga profesimu tampil lebih dulu."
                      : "The ones that suit your three professions come first."
                    : isId
                      ? "Selesaikan 45 skenario supaya yang sejalur denganmu tampil lebih dulu."
                      : "Finish the 45 scenarios to see the ones on your path first."}
                </p>
              </div>
              <div
                role="group"
                aria-label={isId ? "Filter kategori" : "Filter by category"}
                className="grid w-fit grid-cols-[repeat(4,auto)] rounded-full border border-light-outline-variant bg-light-surface p-1"
              >
                <SlidingThumb
                  at={FILTERS.findIndex((f) => f.id === filter)}
                  radius={18}
                  className="bg-light-primary"
                />
                {FILTERS.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={filter === f.id}
                    onClick={() => setFilter(f.id)}
                    style={gridCell(i)}
                    className={`relative cursor-pointer rounded-full px-2.5 py-2 text-label-sm transition-colors duration-200 sm:px-4 sm:text-label-lg ${
                      filter === f.id ? "text-light-on-primary" : "text-light-on-surface hover:text-light-primary"
                    }`}
                  >
                    {f.label[locale]}
                  </button>
                ))}
              </div>
            </header>

            {visibleOpportunities.length === 0 ? (
              <p className="py-16 text-center text-body-md text-light-on-surface-variant">
                {isId ? "Belum ada peluang yang dibuka di kategori ini." : "Nothing is open in this category right now."}
              </p>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visibleOpportunities.map((op, idx) => (
                  <li key={op.id} className={`flex flex-col overflow-hidden ${REPORT_CARD}`}>
                    <img
                      src={getOpportunityImage(op.category, idx)}
                      alt=""
                      loading="lazy"
                      className="h-36 w-full bg-tunas-cream object-cover"
                    />
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-label-sm text-light-on-surface-variant">
                          {CATEGORY_LABEL[op.category][locale]}
                        </span>
                        {op.onPath && onPathChip}
                      </div>
                      <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
                        {op.title[locale]}
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant">{op.organizer}</p>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                        <span className="font-mono text-label-sm text-light-secondary tabular-nums">
                          {deadlineLabel(op.deadline)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedOpp(op)}
                          className="cursor-pointer rounded-full bg-light-primary px-5 py-2 text-label-lg text-light-on-primary transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
                        >
                          {isId ? "Lihat" : "View"}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </DashboardShell>

      <TunasDrawer userId={currentUser.id} />

      {/* Opportunity Detail Modal */}
      <Modal
        open={Boolean(selectedOpp)}
        onClose={() => setSelectedOpp(null)}
        badge={
          selectedOpp
            ? `${CATEGORY_LABEL[selectedOpp.category][locale]} · ${formatDate(selectedOpp.deadline, locale)}`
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
                className="inline-flex items-center gap-1.5 rounded-full border border-light-primary/40 bg-light-surface-variant/60 px-4 py-2 text-xs font-semibold text-light-primary transition-[scale,background-color] duration-120 hover:bg-light-surface-variant active:scale-[0.97]"
              >
                <Icon
                  name={savedNoticeId === selectedOpp.id ? "check" : "checklist"}
                  size={14}
                />
                {savedNoticeId === selectedOpp.id
                  ? isId
                    ? "Tersimpan di target"
                    : "Saved to your goals"
                  : isId
                    ? "Simpan ke target"
                    : "Save to goals"}
              </button>
              <a
                href={selectedOpp.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-white transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
              >
                {isId ? "Pendaftaran Resmi" : "Official Registration"}
                <Icon name="external" size={13} />
              </a>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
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
