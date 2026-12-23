"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { TREE_MAP } from "@/data/trees";
import type { Locale, QuizDraft, QuizResult, StudentUser } from "@/types/legit";

export type DashboardTab = "summary" | "opportunities";

interface DashboardBannerProps {
  user: StudentUser;
  locale: Locale;
  onToggleLocale: () => void;
  savedResult: QuizResult | null;
  quizDraft: QuizDraft | null;
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
}

export function DashboardBanner({
  user,
  locale,
  onToggleLocale,
  savedResult,
  quizDraft,
  activeTab,
  onTabChange,
}: DashboardBannerProps) {
  const isId = locale === "id";
  const bannerRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);

  // Auto-pause ambient water & light wave when scrolled off-screen (MOTION_PLAN.md)
  useEffect(() => {
    const el = bannerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const primaryTree = savedResult ? TREE_MAP[savedResult.primaryTreeId] : null;
  const primaryMatch = savedResult?.ranking[0]?.percentage;
  const draftCount = quizDraft ? Object.keys(quizDraft.answers).length : 0;

  const dateLabel = new Intl.DateTimeFormat(isId ? "id-ID" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <header
      ref={bannerRef}
      data-paused={inView ? "false" : "true"}
      className="dashboard-banner relative w-full overflow-hidden bg-light-primary text-white"
    >
      {/* Full-bleed Sunlit Botanical Forest Canopy */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src="/images/hero_forest_wave.jpg"
          alt=""
          className="h-full w-full object-cover object-bottom saturate-110"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-black/15" />
      </div>

      {/* Signature Moment B: Composite-only Water-and-Light Wave (opacity + translate3d) */}
      <div aria-hidden="true" className="dashboard-banner__light-pulse" />
      <div aria-hidden="true" className="dashboard-banner__water-wave" />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 sm:px-6">
        {/* Top Utility Row (Exact Stitch 04 layout — NO separate public navbar) */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-white/90">{dateLabel}</span>
            <h1 className="font-display text-[30px] font-semibold leading-tight text-white drop-shadow-xs sm:text-[40px]">
              {isId ? "Selamat Datang, " : "Welcome back, "}
              <span className="italic">{user.name}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs backdrop-blur-md">
                <Icon name="forest" size={14} />
                {primaryTree
                  ? `${primaryTree.treeName[locale]} · ${primaryMatch ?? 0}%`
                  : isId
                    ? "Belum Ada Pohon"
                    : "No Tree Yet"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs backdrop-blur-md">
                <Icon name="eco" size={14} />
                {primaryTree
                  ? isId
                    ? "Tahap Daun · 45/45 Selesai"
                    : "Leaves Stage · 45/45 Done"
                  : draftCount >= 16
                    ? isId
                      ? `Tahap Batang · ${draftCount}/45`
                      : `Trunk Stage · ${draftCount}/45`
                    : isId
                      ? `Tahap Tunas · ${draftCount}/45`
                      : `Sprout Stage · ${draftCount}/45`}
              </span>
            </div>
          </div>

          {/* Right Circular Glassmorphic Icon Controls & Avatar (matching Stitch 04) */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              aria-label={isId ? "Jelajahi Halaman Utama" : "Open Home Page"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white shadow-xs backdrop-blur-md transition-[background-color] duration-120 hover:bg-white/25"
            >
              <Icon name="home" size={17} />
            </Link>
            <button
              type="button"
              onClick={onToggleLocale}
              aria-label={isId ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 font-mono text-xs font-semibold text-white uppercase shadow-xs backdrop-blur-md transition-[background-color] duration-120 hover:bg-white/25"
            >
              {locale}
            </button>
            <Link
              href="/profil"
              aria-label={isId ? "Ganti Profil Belajar" : "Switch Learning Profile"}
              className="h-10 w-10 overflow-hidden rounded-full border-2 border-white/80 bg-tunas-cream shadow-md transition-transform duration-120 hover:scale-105"
            >
              <img
                src="/images/tunas-avatar.png"
                alt={`Avatar ${user.name}`}
                className="h-full w-full object-cover"
              />
            </Link>
          </div>
        </div>

        {/* Bottom-Attached Glassmorphic Folder Tab Bar flush to banner bottom edge */}
        <div className="flex items-end justify-between gap-3">
          <nav aria-label="Navigasi dashboard" className="flex items-center gap-1.5">
            {(
              [
                { id: "summary", label: isId ? "Ringkasan" : "Summary" },
                { id: "opportunities", label: isId ? "Peluang" : "Opportunities" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id)}
                  className={`rounded-t-xl px-5 py-2.5 text-sm font-semibold transition-[background-color,color] duration-120 ${
                    active
                      ? "border-x border-t border-white/35 bg-white/25 text-white shadow-xs backdrop-blur-md"
                      : "text-white/85 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <Link
              href="/pro"
              className="rounded-t-xl px-5 py-2.5 text-sm font-semibold text-white/85 transition-[background-color,color] duration-120 hover:bg-white/15 hover:text-white"
            >
              Pro
            </Link>
          </nav>

          <Link
            href="/quiz?resume=1"
            className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-tunas-cream px-4 py-2 text-xs font-semibold text-light-primary shadow-md transition-[transform,background-color] duration-120 hover:bg-white active:scale-[0.97]"
          >
            <span>
              {draftCount > 0 && !primaryTree
                ? isId
                  ? `Lanjutkan Kuesioner (${draftCount}/45)`
                  : `Continue Quiz (${draftCount}/45)`
                : isId
                  ? "Lanjutkan Kuesioner"
                  : "Continue Questionnaire"}
            </span>
            <Icon name="arrow_forward" size={14} />
          </Link>
        </div>
      </div>
    </header>
  );
}
