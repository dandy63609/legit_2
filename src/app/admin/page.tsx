"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import { PARENT_CLUSTER_LABELS, PARENT_CLUSTER_ORDER } from "@/data/trees";
import { getLegitRepo, type AdminDashboardStats } from "@/lib/repo";
import type {
  OpportunityCategory,
  OpportunityListing,
  TrackId,
} from "@/types/legit";

type AdminMobileTab = "analytics" | "programs";
type ChartGranularity = "daily" | "monthly";

const DAILY_SERIES = [
  { label: "25 Nov", value: 490, active: false },
  { label: "26 Nov", value: 525, active: false },
  { label: "27 Nov", value: 540, active: false },
  { label: "28 Nov", value: 510, active: false },
  { label: "29 Nov", value: 575, active: false },
  { label: "30 Nov", value: 605, active: false },
  { label: "01 Des", value: 620, active: true },
  { label: "02 Des", value: 695, active: true },
  { label: "03 Des", value: 688, active: true },
  { label: "04 Des", value: 642, active: true },
];

const MONTHLY_SERIES = [
  { label: "Jul", value: 9420, active: false },
  { label: "Agu", value: 11380, active: false },
  { label: "Sep", value: 12950, active: false },
  { label: "Okt", value: 14120, active: false },
  { label: "Nov", value: 15560, active: false },
  { label: "Des", value: 18420, active: true },
];

interface FormState {
  id?: string;
  titleId: string;
  titleEn: string;
  summaryId: string;
  summaryEn: string;
  organizer: string;
  category: OpportunityCategory;
  tracks: TrackId[];
  deadline: string;
  sourceType: "instagram" | "website";
  sourceHandle: string;
  registrationUrl: string;
  isArchived: boolean;
}

const EMPTY_FORM: FormState = {
  titleId: "",
  titleEn: "",
  summaryId: "",
  summaryEn: "",
  organizer: "",
  category: "competition",
  tracks: ["advokat"],
  deadline: "2026-12-31",
  sourceType: "website",
  sourceHandle: "",
  registrationUrl: "https://",
  isArchived: false,
};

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

export default function AdminPage() {
  const router = useRouter();
  const {
    hydrated,
    locale,
    setLocale,
    currentUser,
    isCloudMode,
    todayDate,
    opportunities,
    refreshOpportunities,
    upsertOpportunity,
    toggleArchiveOpportunity,
    logoutStudent,
  } = useApp();
  const isId = locale === "id";

  const [mobileTab, setMobileTab] = useState<AdminMobileTab>("analytics");
  const [granularity, setGranularity] = useState<ChartGranularity>("daily");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [listFilter, setListFilter] = useState<OpportunityCategory | "all">("all");
  const [showArchived, setShowArchived] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [liveStats, setLiveStats] = useState<AdminDashboardStats | null>(null);

  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    if (isAdmin) {
      void refreshOpportunities(true);
      const repo = getLegitRepo();
      if (repo.getAdminStats) {
        void repo.getAdminStats().then((stats) => {
          if (stats) setLiveStats(stats);
        });
      }
    }
  }, [isAdmin, refreshOpportunities]);

  const today = todayDate || "2026-01-01";
  const activeCount = useMemo(
    () => opportunities.filter((o) => !o.isArchived && o.deadline >= today).length,
    [opportunities, today]
  );

  const visibleList = useMemo(() => {
    return opportunities
      .filter((o) => (showArchived ? true : !o.isArchived))
      .filter((o) => (listFilter === "all" ? true : o.category === listFilter))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [opportunities, showArchived, listFilter]);

  const chartData = useMemo(() => {
    if (liveStats) {
      const source =
        granularity === "daily"
          ? liveStats.dailySignups
          : liveStats.monthlySignups;
      const activeCutoff = Math.max(0, source.length - (granularity === "daily" ? 3 : 1));
      return source.map((pt, idx) => ({
        label: pt.label,
        value: pt.value,
        active: idx >= activeCutoff,
      }));
    }
    return granularity === "daily" ? DAILY_SERIES : MONTHLY_SERIES;
  }, [liveStats, granularity]);

  const maxChartVal = Math.max(...chartData.map((d) => d.value), 1);
  const periodTotal = chartData.reduce((acc, d) => acc + d.value, 0);
  const peakPoint = chartData.reduce(
    (best, d) => (d.value > best.value ? d : best),
    chartData[0] ?? { label: "-", value: 0, active: false }
  );
  const periodAvg =
    chartData.length > 0 ? Math.round(periodTotal / chartData.length) : 0;

  const toggleTrack = (trackId: TrackId) => {
    setForm((prev) => {
      const exists = prev.tracks.includes(trackId);
      const next = exists
        ? prev.tracks.filter((t) => t !== trackId)
        : [...prev.tracks, trackId];
      return { ...prev, tracks: next };
    });
  };

  const loadIntoForm = (op: OpportunityListing) => {
    setForm({
      id: op.id,
      titleId: op.title.id,
      titleEn: op.title.en,
      summaryId: op.summary.id,
      summaryEn: op.summary.en,
      organizer: op.organizer,
      category: op.category,
      tracks: op.tracks,
      deadline: op.deadline,
      sourceType: op.sourceType,
      sourceHandle: op.sourceHandle,
      registrationUrl: op.registrationUrl,
      isArchived: op.isArchived,
    });
    setFeedback(null);
    setMobileTab("programs");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const titleId = form.titleId.trim();
    const titleEn = form.titleEn.trim() || titleId;
    const summaryId = form.summaryId.trim();
    const summaryEn = form.summaryEn.trim() || summaryId;

    if (!titleId || !summaryId || !form.organizer.trim() || !form.deadline.trim()) {
      setFeedback({
        type: "err",
        text: isId
          ? "Lengkapi judul, ringkasan, penyelenggara, dan tenggat."
          : "Please complete title, summary, organizer, and deadline.",
      });
      return;
    }

    if (form.tracks.length === 0) {
      setFeedback({
        type: "err",
        text: isId
          ? "Pilih minimal 1 target kluster karier hukum."
          : "Select at least 1 target legal cluster.",
      });
      return;
    }

    if (!/^https?:\/\/.+/i.test(form.registrationUrl.trim())) {
      setFeedback({
        type: "err",
        text: isId
          ? "URL pendaftaran harus diawali http:// atau https://."
          : "Registration URL must start with http:// or https://.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await upsertOpportunity({
        id: form.id,
        title: { id: titleId, en: titleEn },
        summary: { id: summaryId, en: summaryEn },
        organizer: form.organizer.trim(),
        category: form.category,
        tracks: form.tracks,
        deadline: form.deadline,
        sourceType: form.sourceType,
        sourceHandle: form.sourceHandle.trim() || form.organizer.trim(),
        registrationUrl: form.registrationUrl.trim(),
        isArchived: form.isArchived,
      });

      if (!res.ok) {
        setFeedback({
          type: "err",
          text:
            res.message ||
            (isId ? "Gagal menyimpan program." : "Failed to save listing."),
        });
        return;
      }

      setFeedback({
        type: "ok",
        text: form.id
          ? isId
            ? "Perubahan program berhasil disimpan."
            : "Listing updated successfully."
          : isId
            ? "Program berhasil ditambahkan ke daftar terpublikasi."
            : "Program published successfully.",
      });
      setForm(EMPTY_FORM);
    } finally {
      setSaving(false);
    }
  };

  // Strict FR-10 / FR-11 Role Gate (NO landing navbar)
  if (hydrated && !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-light-surface-container-low px-4 py-12 text-center">
        <div className="w-full max-w-md rounded-3xl border border-light-outline-variant bg-white p-8 shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-light-error-container text-light-error">
            <Icon name="lock" size={26} />
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold text-light-on-surface">
            {isId ? "Akses Khusus Kurator Admin" : "Curator Admin Access Required"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-light-on-surface-variant">
            {isId
              ? "Halaman ini dilindungi kebijakan peran (RLS) dan hanya dapat diakses oleh akun kurator berizin."
              : "This workspace is role-gated and only accessible to authorized Legit curator accounts."}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/auth?next=/admin"
              className="rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-white transition-[background-color] duration-120 hover:bg-light-primary-container"
            >
              {isId ? "Masuk sebagai Kurator" : "Sign In as Curator"}
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full border border-light-outline-variant px-5 py-2.5 text-sm font-medium text-light-on-surface-variant hover:bg-light-surface-container-low"
            >
              {isId ? "Kembali ke Dashboard" : "Back to Dashboard"}
            </Link>
          </div>
          {!isCloudMode ? (
            <p className="mt-6 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-mono text-[11px] text-light-outline">
              Local Dev Seed Admin: curator@legit.local / curator-local-dev
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-light-surface-container-low">
      {/* Stitch 07 Full-Bleed Sunlit Botanical Banner (NO landing navbar, utility-first CSS-only) */}
      <header className="relative overflow-hidden bg-light-primary text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src="/images/hero_forest_wave.jpg"
            alt=""
            className="h-full w-full object-cover object-bottom saturate-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/15" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-5 px-4 pb-6 pt-6 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-white/90">
                {isId
                  ? `Panel Pengelola · ${isCloudMode ? "Supabase RLS" : "Mode Lokal"}`
                  : `Curator Workspace · ${isCloudMode ? "Supabase RLS" : "Local Mode"}`}
              </span>
              <h1 className="font-display text-[32px] font-semibold leading-tight text-white drop-shadow-xs sm:text-[40px]">
                Dashboard Admin <span className="italic">Legit</span>
              </h1>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs backdrop-blur-md">
                  <Icon name="monitoring" size={14} />
                  {isId ? "Analitik Pengunjung Aktif" : "Visitor Analytics Live"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white tabular-nums shadow-xs backdrop-blur-md">
                  <Icon name="workspace_premium" size={14} />
                  {activeCount} {isId ? "Program Terpublikasi" : "Active Programs"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                aria-label={isId ? "Buka Halaman Utama" : "Open Home"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white shadow-xs backdrop-blur-md transition-[background-color] duration-120 hover:bg-white/25"
              >
                <Icon name="home" size={17} />
              </Link>
              <button
                type="button"
                onClick={() => setLocale(isId ? "en" : "id")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 font-mono text-xs font-semibold text-white uppercase shadow-xs backdrop-blur-md transition-[background-color] duration-120 hover:bg-white/25"
              >
                {locale}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logoutStudent();
                  router.push("/auth");
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-semibold text-white shadow-xs backdrop-blur-md transition-[background-color] duration-120 hover:bg-white/25 sm:text-sm"
              >
                <Icon name="logout" size={15} />
                <span>{isId ? "Keluar" : "Sign Out"}</span>
              </button>
            </div>
          </div>

          {/* Mobile 2-Tab Switcher (Analitik Web <-> Input & Program) */}
          <div className="grid grid-cols-2 rounded-full border border-white/25 bg-black/25 p-1 backdrop-blur-md lg:hidden">
            {(
              [
                { id: "analytics", label: isId ? "Analitik Web" : "Analytics" },
                { id: "programs", label: isId ? "Input & Program" : "Programs" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMobileTab(t.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-[background-color,color] duration-120 ${
                  mobileTab === t.id
                    ? "bg-white text-light-primary"
                    : "text-white/85"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Stitch 07 Admin Workspace */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-7 sm:px-6">
        {/* 1. Top 3-Column Visitor & Program KPI Bento */}
        <section
          aria-label="Ringkasan trafik dan program"
          className={`grid grid-cols-1 items-stretch gap-5 md:grid-cols-3 ${
            mobileTab === "analytics" ? "grid" : "hidden lg:grid"
          }`}
        >
          {/* KPI 1: Total Students / Monthly Visitors */}
          <article className="flex h-full flex-col justify-between gap-3 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-light-on-surface-variant">
                <Icon name="monitoring" size={16} className="text-light-primary" />
                <span className="text-xs font-semibold">
                  {liveStats
                    ? isId
                      ? "Mahasiswa Terdaftar"
                      : "Registered Students"
                    : isId
                      ? "Pengunjung Bulanan"
                      : "Monthly Visitors"}
                </span>
              </div>
              <span className="rounded-full bg-light-surface-variant px-2.5 py-0.5 text-xs font-semibold text-light-primary tabular-nums">
                {liveStats ? "Live DB" : "+18,4%"}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[38px] font-semibold leading-none text-light-on-surface tabular-nums">
                {liveStats
                  ? liveStats.totalStudents.toLocaleString("id-ID")
                  : "18.420"}
              </span>
              <span className="text-xs text-light-on-surface-variant">
                {liveStats
                  ? isId
                    ? "Total akun aktif"
                    : "Total accounts"
                  : "Desember 2026"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-light-outline-variant/50 pt-2.5 text-xs">
              <span className="text-light-on-surface-variant">
                {liveStats
                  ? isId
                    ? `Draf kuis aktif: ${liveStats.activeDrafts}`
                    : `Active drafts: ${liveStats.activeDrafts}`
                  : isId
                    ? "Bulan lalu: 15.560"
                    : "Last month: 15,560"}
              </span>
              <span className="font-mono font-semibold text-light-primary tabular-nums">
                {liveStats
                  ? isId
                    ? "Supabase RLS"
                    : "Supabase RLS"
                  : `11.240 ${isId ? "unik" : "unique"}`}
              </span>
            </div>
          </article>

          {/* KPI 2: Completed Assessments / Daily Visitors */}
          <article className="flex h-full flex-col justify-between gap-3 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-light-on-surface-variant">
                <Icon name="bolt" size={16} className="text-light-secondary" />
                <span className="text-xs font-semibold">
                  {liveStats
                    ? isId
                      ? "Asesmen 45 Skenario"
                      : "Completed Assessments"
                    : isId
                      ? "Pengunjung Harian"
                      : "Daily Visitors"}
                </span>
              </div>
              <span className="rounded-full bg-light-secondary-container px-2.5 py-0.5 text-xs font-semibold text-light-on-secondary-container tabular-nums">
                {liveStats
                  ? `${liveStats.totalStudents > 0 ? Math.round((liveStats.completedAssessments / liveStats.totalStudents) * 100) : 0}%`
                  : "+9,2%"}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[38px] font-semibold leading-none text-light-on-surface tabular-nums">
                {liveStats
                  ? liveStats.completedAssessments.toLocaleString("id-ID")
                  : "642"}
              </span>
              <span className="text-xs text-light-on-surface-variant">
                {liveStats
                  ? isId
                    ? "Pohon selesai"
                    : "Trees generated"
                  : isId
                    ? "Hari ini · 04 Des"
                    : "Today · Dec 04"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-light-outline-variant/50 pt-2.5 text-xs">
              <span className="text-light-on-surface-variant">
                {liveStats
                  ? isId
                    ? `Arsip program: ${liveStats.archivedOpportunities}`
                    : `Archived programs: ${liveStats.archivedOpportunities}`
                  : isId
                    ? "Rata-rata 14 hari: 588"
                    : "14-day avg: 588"}
              </span>
              <span className="font-mono font-semibold text-light-secondary tabular-nums">
                {liveStats
                  ? `${liveStats.completedAssessments} ${isId ? "laporan" : "reports"}`
                  : `384 ${isId ? "kuis" : "quizzes"}`}
              </span>
            </div>
          </article>

          {/* Active Curated Programs */}
          <article className="flex h-full flex-col justify-between gap-3 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-light-on-surface-variant">
                <Icon name="workspace_premium" size={16} className="text-light-tertiary" />
                <span className="text-xs font-semibold">
                  {isId ? "Event & Lomba Aktif" : "Active Listings"}
                </span>
              </div>
              <span className="rounded-full bg-light-tertiary-container px-2.5 py-0.5 text-xs font-semibold text-light-on-tertiary-container">
                Live
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[38px] font-semibold leading-none text-light-on-surface tabular-nums">
                {activeCount}
              </span>
              <span className="text-xs text-light-on-surface-variant">
                {isId
                  ? "Tampil di Dashboard & Laporan"
                  : "Live on Dashboard & Reports"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-light-outline-variant/50 pt-2.5 text-xs">
              <span className="text-light-on-surface-variant">
                {isId ? "Input manual siap pakai" : "Manual curation ready"}
              </span>
              <span className="font-mono font-semibold text-light-tertiary">
                {isId ? "Sinkron" : "Synced"}
              </span>
            </div>
          </article>
        </section>

        {/* 2. Middle 12-Col Grid: Visitor Traffic Chart (7 cols) + Manual Input Form (5 cols) */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Statistik Kunjungan Web */}
          <article
            className={`flex flex-col gap-5 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs lg:col-span-7 ${
              mobileTab === "analytics" ? "flex" : "hidden lg:flex"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[24px] font-semibold text-light-on-surface">
                  {isId ? "Statistik Kunjungan Web" : "Web Visitor Analytics"}
                </h2>
                <p className="text-xs text-light-on-surface-variant">
                  {granularity === "daily"
                    ? isId
                      ? "Jumlah pengunjung harian selama 10 hari terakhir"
                      : "Daily visitors over the past 10 days"
                    : isId
                      ? "Tren pengunjung bulanan 6 bulan terakhir"
                      : "Monthly visitor growth over the past 6 months"}
                </p>
              </div>

              <div
                role="group"
                aria-label="Rentang waktu"
                className="inline-flex gap-1 rounded-full border border-light-outline-variant bg-light-surface-container p-1"
              >
                {(
                  [
                    { id: "daily", label: isId ? "Harian" : "Daily" },
                    { id: "monthly", label: isId ? "Bulanan" : "Monthly" },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGranularity(g.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-[background-color,color] duration-120 ${
                      granularity === g.id
                        ? "bg-light-primary text-white"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chart Summary Strip */}
            <div className="grid grid-cols-3 gap-3 rounded-lg border border-light-outline-variant/50 bg-light-surface-container-low p-4">
              <div>
                <p className="text-[11px] text-light-on-surface-variant">
                  {isId ? "Total Periode" : "Period Total"}
                </p>
                <p className="mt-0.5 text-lg font-semibold text-light-on-surface tabular-nums">
                  {periodTotal.toLocaleString("id-ID")}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-light-on-surface-variant">
                  {liveStats
                    ? isId
                      ? "Puncak Pendaftaran"
                      : "Peak Signups"
                    : isId
                      ? "Puncak Kunjungan"
                      : "Peak Traffic"}
                </p>
                <p className="mt-0.5 text-lg font-semibold text-light-primary tabular-nums">
                  {peakPoint.value.toLocaleString("id-ID")} ({peakPoint.label})
                </p>
              </div>
              <div>
                <p className="text-[11px] text-light-on-surface-variant">
                  {isId ? "Rata-rata" : "Average"}
                </p>
                <p className="mt-0.5 text-lg font-semibold text-light-on-surface tabular-nums">
                  {periodAvg.toLocaleString("id-ID")}{" "}
                  {granularity === "daily"
                    ? isId
                      ? "/ hari"
                      : "/ day"
                    : isId
                      ? "/ bln"
                      : "/ mo"}
                </p>
              </div>
            </div>

            {/* Vertical Bar Chart (Exact Stitch 07 layout) */}
            <div className="flex h-60 items-end justify-between gap-2 border-b border-light-outline-variant px-2 pb-2 pt-4">
              {chartData.map((bar) => {
                const ratio = Math.max(bar.value / maxChartVal, 0.12);
                return (
                  <div
                    key={bar.label}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[10px] text-light-on-surface-variant tabular-nums">
                      {bar.value.toLocaleString("id-ID")}
                    </span>
                    <div className="flex w-full max-w-[44px] flex-1 items-end justify-center">
                      <div
                        className={`h-full w-full origin-bottom rounded-t-md transition-[transform,background-color] duration-120 ${
                          bar.active
                            ? "bg-light-primary"
                            : "bg-light-surface-variant"
                        }`}
                        style={{ transform: `scaleY(${ratio})` }}
                      />
                    </div>
                    <span className="whitespace-nowrap text-[10px] text-light-on-surface-variant">
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-light-on-surface-variant">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-xs bg-light-primary" />
                  {isId ? "Periode berjalan" : "Current period"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-xs bg-light-surface-variant" />
                  {isId ? "Periode sebelumnya" : "Prior period"}
                </span>
              </div>
              <span>{isId ? "Tersinkronisasi otomatis" : "Auto-synced"}</span>
            </div>
          </article>

          {/* Right 5 Cols: Input Manual Program (Exact Stitch 07) */}
          <article
            className={`flex flex-col gap-4 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs lg:col-span-5 ${
              mobileTab === "programs" ? "flex" : "hidden lg:flex"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[24px] font-semibold text-light-on-surface">
                  {form.id
                    ? isId
                      ? "Edit Program"
                      : "Edit Listing"
                    : isId
                      ? "Input Manual Program"
                      : "Publish New Program"}
                </h2>
                <p className="text-xs text-light-on-surface-variant">
                  {isId
                    ? "Tambahkan event, lomba, atau sertifikasi baru"
                    : "Add a curated event, competition, or certification"}
                </p>
              </div>
              {form.id ? (
                <button
                  type="button"
                  onClick={() => setForm(EMPTY_FORM)}
                  className="text-xs font-semibold text-light-secondary hover:underline"
                >
                  {isId ? "Batal" : "Cancel"}
                </button>
              ) : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-tunas-cream text-light-primary">
                  <Icon name="add" size={18} />
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
              <div>
                <label className="mb-1 block text-xs font-medium text-light-on-surface">
                  {isId ? "Judul Event / Lomba / Sertifikasi (ID)" : "Title (ID)"}
                </label>
                <input
                  type="text"
                  value={form.titleId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, titleId: e.target.value }))
                  }
                  placeholder="Contoh: Seminar Nasional Hukum & AI 2027"
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-xs text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-light-on-surface-variant">
                  Title (EN — optional fallback to ID)
                </label>
                <input
                  type="text"
                  value={form.titleEn}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, titleEn: e.target.value }))
                  }
                  placeholder="e.g. National Law & AI Seminar 2027"
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-xs text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-light-on-surface">
                    {isId ? "Kategori" : "Category"}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        category: e.target.value as OpportunityCategory,
                      }))
                    }
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-xs text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                  >
                    <option value="competition">Lomba</option>
                    <option value="certification">Sertifikasi</option>
                    <option value="event">Event / Seminar</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-light-on-surface">
                    {isId ? "Tenggat" : "Deadline"}
                  </label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, deadline: e.target.value }))
                    }
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-xs text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-light-on-surface">
                    {isId ? "Penyelenggara" : "Organizer"}
                  </label>
                  <input
                    type="text"
                    value={form.organizer}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, organizer: e.target.value }))
                    }
                    placeholder="FHUI / Daring"
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-xs text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-light-on-surface">
                    {isId ? "URL Resmi" : "Official URL"}
                  </label>
                  <input
                    type="url"
                    value={form.registrationUrl}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, registrationUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-xs text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-light-on-surface">
                  {isId ? "Target Kluster Pohon Karier" : "Target Career Clusters"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PARENT_CLUSTER_ORDER.map((cid) => {
                    const checked = form.tracks.includes(cid);
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => toggleTrack(cid)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-[background-color,color] duration-120 ${
                          checked
                            ? "bg-light-primary text-white"
                            : "border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant"
                        }`}
                      >
                        {PARENT_CLUSTER_LABELS[cid][locale]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-light-on-surface">
                  {isId ? "Deskripsi Singkat (ID)" : "Summary (ID)"}
                </label>
                <textarea
                  rows={2}
                  value={form.summaryId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, summaryId: e.target.value }))
                  }
                  placeholder="Ringkasan singkat manfaat dan syarat pendaftaran..."
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-xs text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                />
              </div>

              {feedback ? (
                <div
                  role="status"
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
                    feedback.type === "ok"
                      ? "bg-light-surface-variant text-light-primary"
                      : "bg-light-error-container text-light-on-error-container"
                  }`}
                >
                  {feedback.text}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-[background-color] duration-120 hover:bg-light-primary-container disabled:opacity-60"
              >
                <Icon name="publish" size={14} />
                <span>
                  {saving
                    ? isId
                      ? "Menyimpan..."
                      : "Saving..."
                    : form.id
                      ? isId
                        ? "Simpan Perubahan"
                        : "Save Changes"
                      : isId
                        ? "Publikasikan Program"
                        : "Publish Program"}
                </span>
              </button>
            </form>
          </article>
        </section>

        {/* 3. Bottom Table: Daftar Event, Lomba & Seminar Terpublikasi (Exact Stitch 07) */}
        <section
          aria-label="Daftar program terpublikasi"
          className={`flex flex-col gap-4 rounded-xl border border-light-outline-variant/70 bg-light-surface p-6 shadow-xs ${
            mobileTab === "programs" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[24px] font-semibold text-light-on-surface">
                {isId
                  ? "Daftar Event, Lomba & Sertifikasi Terpublikasi"
                  : "Published Opportunities Directory"}
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                {isId
                  ? "Kelola item yang tampil pada rekomendasi pengguna"
                  : "Manage items live across student dashboards and reports"}
              </p>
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
                  onClick={() => setListFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-[background-color,color,border-color] duration-120 ${
                    listFilter === f.id
                      ? "bg-light-primary text-white"
                      : "border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary"
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 text-xs text-light-on-surface-variant">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(e) => setShowArchived(e.target.checked)}
                  className="accent-light-primary"
                />
                {isId ? "Arsip" : "Archived"}
              </label>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-light-surface-container-low text-xs font-semibold text-light-on-surface-variant">
                  <th className="rounded-l-lg px-4 py-3" scope="col">
                    Program
                  </th>
                  <th className="px-4 py-3" scope="col">
                    {isId ? "Kategori" : "Category"}
                  </th>
                  <th className="px-4 py-3" scope="col">
                    {isId ? "Target Kluster" : "Target Clusters"}
                  </th>
                  <th className="px-4 py-3" scope="col">
                    {isId ? "Tenggat" : "Deadline"}
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Status
                  </th>
                  <th className="rounded-r-lg px-4 py-3 text-right" scope="col">
                    {isId ? "Aksi" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/50">
                {visibleList.map((op) => (
                  <tr
                    key={op.id}
                    className={`transition-[background-color] duration-120 hover:bg-light-surface-container-low/70 ${
                      op.isArchived ? "opacity-65" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold text-light-on-surface">
                        {op.title[locale]}
                      </p>
                      <p className="text-xs text-light-on-surface-variant">
                        {op.organizer}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-light-surface-variant px-2.5 py-1 text-xs font-medium text-light-primary">
                        {getCategoryLabel(op.category, locale)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-light-on-surface">
                      {op.tracks
                        .slice(0, 2)
                        .map((t) => PARENT_CLUSTER_LABELS[t][locale])
                        .join(", ")}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-light-on-surface-variant tabular-nums">
                      {op.deadline}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          op.isArchived
                            ? "bg-light-error-container text-light-on-error-container"
                            : "border border-light-outline-variant text-light-primary"
                        }`}
                      >
                        {op.isArchived
                          ? isId
                            ? "Diarsipkan"
                            : "Archived"
                          : isId
                            ? "Aktif"
                            : "Live"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => loadIntoForm(op)}
                          className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant px-3 py-1.5 text-xs font-medium text-light-on-surface hover:border-light-primary"
                        >
                          <Icon name="edit" size={12} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleArchiveOpportunity(op.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant px-3 py-1.5 text-xs font-medium text-light-error hover:bg-light-error-container hover:text-light-on-error-container"
                        >
                          {op.isArchived
                            ? isId
                              ? "Pulihkan"
                              : "Restore"
                            : isId
                              ? "Arsip"
                              : "Archive"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between border-t border-light-outline-variant/60 px-4 py-5 text-xs text-light-on-surface-variant sm:px-6">
        <span>Legit Admin · Panel Analitik &amp; Kurasi Program Hukum</span>
        <span>Tunas Botanical Editorial</span>
      </footer>
    </div>
  );
}
