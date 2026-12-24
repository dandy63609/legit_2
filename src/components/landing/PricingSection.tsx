"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";
import { DAILY_QUESTION_LIMIT, formatRupiah, PRO_PLANS } from "@/lib/pro";

const FREE_FEATURES = {
  id: [
    "45 skenario refleksi minat lengkap",
    "Peta 16 Pohon Profesi Hukum Indonesia",
    "Hasil lengkap dengan analisis 12 dimensi",
    "Direktori lomba, sertifikasi & event hukum",
  ],
  en: [
    "All 45 career reflection scenarios",
    "Map of 16 Indonesian legal career trees",
    "Full result with 12-dimension analysis",
    "Directory of law competitions, certifications & events",
  ],
};

const PRO_FEATURES = {
  id: [
    "Kurikulum 4 fase untuk profesi yang cocok denganmu",
    "Setiap langkah menghasilkan isi portofolio",
    `Chatbot Tunas, ${DAILY_QUESTION_LIMIT} pertanyaan per hari`,
    "Sekali bayar, tanpa perpanjangan otomatis",
  ],
  en: [
    "4-phase curriculum for your matched profession",
    "Every step produces something for your portfolio",
    `Tunas chatbot, ${DAILY_QUESTION_LIMIT} questions a day`,
    "One payment, no automatic renewal",
  ],
};

function FeatureList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2.5 text-body-sm text-light-on-surface-variant"
        >
          <Icon name="check" size={14} className="mt-0.5 text-light-primary" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function PricingSection() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";
  const [yearly, setYearly] = useState(false);
  const plan = yearly ? "yearly" : "monthly";
  const price = PRO_PLANS[plan].amount / PRO_PLANS[plan].months;

  return (
    <section
      id="paket"
      className="w-full scroll-mt-16 border-t border-light-outline-variant/60 bg-light-background py-16"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 px-6">
        <div className="flex max-w-xl flex-col items-center gap-4 text-center">
          <span className="rounded-full border border-light-outline-variant bg-light-surface-container px-3.5 py-1 font-mono text-label-sm tracking-wider text-light-primary uppercase">
            {isId ? "Paket & Akses" : "Plans & Access"}
          </span>
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
            {isId
              ? "Bertumbuh di Setiap Tahap Karier"
              : "Grow at Every Career Stage"}
          </h2>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {isId
              ? "Mulai dari refleksi gratis bersama Tunas hingga pendampingan karier hukum yang lebih terarah."
              : "From free reflection with Tunas to more focused legal career guidance."}
          </p>

          <div className="flex items-center gap-3 pt-2 font-mono text-label-sm uppercase">
            <span className={yearly ? "text-light-on-surface-variant" : "text-light-on-surface"}>
              {isId ? "1 Bulan" : "1 Month"}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={yearly}
              aria-label={isId ? "Paket 12 bulan" : "12-month pass"}
              onClick={() => setYearly((v) => !v)}
              className="flex h-6 w-12 cursor-pointer items-center rounded-full border border-light-outline-variant bg-light-surface-container-highest p-0.5"
            >
              <span
                className={`h-4 w-4 rounded-full bg-light-primary transition-transform duration-120 ease-out ${
                  yearly ? "translate-x-6" : "translate-x-0.5"
                }`}
              />
            </button>
            <span className={yearly ? "text-light-on-surface" : "text-light-on-surface-variant"}>
              {isId ? "12 Bulan (Hemat 20%)" : "12 Months (Save 20%)"}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col gap-4">
          <div className="grid w-full grid-cols-1 items-stretch gap-3 rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-3 sm:gap-4 sm:p-4 md:grid-cols-2">
            {/* Tunas Gratis */}
            <div className="flex h-full flex-col justify-between gap-6 rounded-xl border border-light-outline-variant/60 bg-light-surface-container p-7">
              <div className="flex flex-col gap-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-light-primary text-light-on-primary">
                  <Icon name="eco" size={18} />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    {isId ? "Tunas Gratis" : "Tunas Free"}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant text-pretty">
                    {isId
                      ? "Untuk mahasiswa hukum yang mulai mengenali minatnya."
                      : "For law students starting to discover their interests."}
                  </p>
                </div>
                <p className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="whitespace-nowrap font-mono text-display-md-mobile text-light-on-surface tabular-nums sm:text-display-md">
                    Rp 0
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">
                    {isId ? "/selamanya" : "/forever"}
                  </span>
                </p>
                <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-5">
                  <p className="text-label-sm font-semibold text-light-on-surface">
                    {isId ? "Yang kamu dapatkan:" : "What you get:"}
                  </p>
                  <FeatureList items={FREE_FEATURES[locale]} />
                </div>
              </div>
              <a
                href="#pratinjau"
                className="inline-flex w-full items-center justify-center rounded-full bg-light-on-surface px-6 py-3 text-label-lg text-light-surface transition-colors duration-120 hover:bg-light-primary"
              >
                {isId ? "Mulai Gratis Sekarang" : "Start Free Now"}
              </a>
            </div>

            {/* Pohon Pro */}
            <div className="flex h-full flex-col justify-between gap-6 rounded-xl border border-light-outline-variant bg-light-surface p-7 shadow-sm">
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-light-outline-variant bg-tunas-cream text-light-primary">
                    <Icon name="park" size={18} />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-tunas-cream px-3 py-1 text-label-sm text-light-primary">
                    <Icon name="auto_awesome" size={12} />
                    {isId ? "Baru" : "New"}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Pohon Pro
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant text-pretty">
                    {isId
                      ? "Untuk persiapan magang, lomba, dan karier terarah."
                      : "For internships, competitions, and a focused career path."}
                  </p>
                </div>
                <p className="flex flex-wrap items-baseline gap-x-1.5" aria-live="polite">
                  <span className="whitespace-nowrap font-mono text-display-md-mobile text-light-on-surface tabular-nums sm:text-display-md">
                    {formatRupiah(price)}
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">
                    {isId ? "/bulan" : "/month"}
                    {yearly
                      ? isId
                        ? ` (dibayar sekali ${formatRupiah(PRO_PLANS.yearly.amount)})`
                        : ` (one payment of ${formatRupiah(PRO_PLANS.yearly.amount)})`
                      : ""}
                  </span>
                </p>
                <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-5">
                  <p className="text-label-sm font-semibold text-light-on-surface">
                    {isId ? "Semua fitur Tunas Gratis, plus:" : "Everything in Tunas Free, plus:"}
                  </p>
                  <FeatureList items={PRO_FEATURES[locale]} />
                </div>
              </div>
              <Link
                href={
                  currentUser
                    ? `/pro?plan=${plan}`
                    : `/auth?mode=register&next=${encodeURIComponent(`/pro?plan=${plan}`)}`
                }
                className="inline-flex w-full items-center justify-center rounded-full bg-light-primary px-6 py-3 text-label-lg text-light-on-primary shadow-sm transition-[transform,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-95"
              >
                {isId ? "Pilih Paket Pohon Pro" : "Choose Pohon Pro"}
              </Link>
            </div>
          </div>

          <div className="relative flex w-full flex-col items-center gap-4 overflow-hidden rounded-2xl border border-light-outline-variant px-6 py-8 text-center">
            <img
              src="/images/pricing_pond.webp"
              alt=""
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-tunas-cream/65 via-tunas-cream/90 to-tunas-cream/65"
            />
            <div className="relative flex items-center justify-center gap-2">
              <img
                src="/images/tunas-avatar-small.webp"
                alt=""
                loading="lazy"
                className="h-11 w-11 rounded-full border border-light-outline-variant bg-light-surface object-contain p-1 shadow-sm"
              />
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-light-primary shadow-sm">
                <Icon name="menu_book" size={18} />
              </span>
            </div>
            <div className="relative flex flex-col gap-1">
              <h3 className="font-display text-title-lg text-light-on-surface">
                {isId
                  ? "Masih bingung menentukan jalur yang tepat?"
                  : "Still unsure which path is right?"}
              </h3>
              <p className="text-body-sm text-light-on-surface-variant text-pretty">
                {isId
                  ? "Coba pratinjau 3 skenario gratis bersama Tunas sebelum memilih paketmu."
                  : "Try 3 free preview scenarios with Tunas before choosing a plan."}
              </p>
            </div>
            <a
              href="#pratinjau"
              className="relative inline-flex items-center gap-2 rounded-full bg-light-on-surface px-5 py-2.5 text-label-lg text-light-surface shadow-sm transition-colors duration-120 hover:bg-light-primary"
            >
              {isId ? "Coba Pratinjau Gratis" : "Try the Free Preview"}
              <Icon name="arrow_forward" size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
