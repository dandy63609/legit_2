"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { GlassThumb } from "@/components/motion/GlassThumb";
import { Reveal } from "@/components/motion/Reveal";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { gridCell } from "@/components/motion/SlidingThumb";
import { Icon } from "@/components/ui/Icon";
import { DAILY_QUESTION_LIMIT, formatRupiah, PRO_OPEN, PRO_PLANS, type ProPlanId } from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

const PERIODS: { id: ProPlanId; label: BilingualText }[] = [
  { id: "monthly", label: { id: "1 bulan", en: "1 month" } },
  { id: "yearly", label: { id: "12 bulan", en: "12 months" } },
];

const PRO_FEATURES = {
  id: [
    "Kurikulum 4 fase untuk profesi terdekatmu",
    "Tiap langkah jadi satu karya untuk portofoliomu",
    `Chatbot Tunas, ${DAILY_QUESTION_LIMIT} pertanyaan per hari`,
    "Kurikulum tetap bisa dibaca setelah masa aktif habis",
  ],
  en: [
    "4-phase curriculum for your closest profession",
    "Every step becomes one piece for your portfolio",
    `Tunas chatbot, ${DAILY_QUESTION_LIMIT} questions a day`,
    "Your curriculum stays readable after your access ends",
  ],
};

const yearlySaving = Math.round(
  (1 - PRO_PLANS.yearly.amount / (PRO_PLANS.monthly.amount * PRO_PLANS.yearly.months)) * 100
);

export function PricingSection() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";
  const [plan, setPlan] = useState<ProPlanId>("monthly");
  const { amount, months } = PRO_PLANS[plan];
  const yearly = plan === "yearly";
  const checkout = `/pro?plan=${plan}`;

  return (
    <section
      id="paket"
      className="w-full scroll-mt-16 bg-light-background py-16 lg:py-24"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 sm:px-6">
        <Reveal className="flex max-w-xl flex-col items-center gap-3 text-center">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
            {isId ? "Tesnya gratis. Bayar kalau mau kurikulum dan chatbot." : "The test is free. Pay only for the curriculum and chatbot."}
          </h2>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {isId
              ? "Laporan lengkap dan direktori peluang juga gratis. Kurikulum dan chatbot ada di Pohon Pro."
              : "The full report and opportunity directory are free too. The curriculum and chatbot come with Pohon Pro."}
          </p>
        </Reveal>

        <fieldset className="grid grid-cols-[auto_auto] rounded-full border border-light-outline-variant bg-light-surface">
          <legend className="sr-only">{isId ? "Pilih masa aktif" : "Choose a period"}</legend>
          {/* A glass thumb that glows leaf green for one month and sun gold for twelve */}
          <GlassThumb at={yearly ? 1 : 0} warm={yearly} />
          {PERIODS.map(({ id, label }, i) => (
            <label
              key={id}
              style={gridCell(i)}
              className={`relative flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 text-label-lg transition-colors duration-280 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-light-primary ${
                plan !== id
                  ? "text-light-on-surface"
                  : yearly
                    ? "text-light-on-tertiary-container"
                    : "text-light-on-primary"
              }`}
            >
              <input
                type="radio"
                name="landing-plan"
                checked={plan === id}
                onChange={() => setPlan(id)}
                className="sr-only"
              />
              {label[locale]}
              {id === "yearly" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-label-sm text-light-tertiary transition-colors duration-280 ${
                    yearly ? "bg-white/55" : "bg-tunas-cream"
                  }`}
                >
                  {isId ? "Hemat" : "Save"} {yearlySaving}%
                </span>
              )}
            </label>
          ))}
        </fieldset>

        <Reveal
          from="scale"
          className="grid w-full overflow-hidden rounded-xl border border-light-outline-variant shadow-[var(--shadow-botanical)] md:grid-cols-2"
        >
          <div className="flex flex-col items-start justify-center gap-5 bg-light-surface p-7 sm:p-10">
            <h3 className="font-headline text-headline-md text-light-primary">Pohon Pro</h3>
            <div aria-live="polite">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="whitespace-nowrap font-mono text-display-lg-mobile text-light-on-surface tabular-nums lg:text-display-md">
                  <RollingNumber text={formatRupiah(amount)} />
                </span>
                <span className="text-body-md text-light-on-surface-variant">
                  / {PERIODS.find((p) => p.id === plan)!.label[locale]}
                </span>
              </p>
              <p className="mt-1 text-body-sm text-light-on-surface-variant">
                {months > 1
                  ? isId
                    ? `Setara ${formatRupiah(amount / months)} per bulan, dibayar sekali.`
                    : `Works out to ${formatRupiah(amount / months)} a month, paid once.`
                  : isId
                    ? "Dibayar sekali, tanpa perpanjangan otomatis."
                    : "Paid once, with no automatic renewal."}
              </p>
            </div>
            {PRO_OPEN ? (
              <Link
                href={currentUser ? checkout : `/auth?mode=register&next=${encodeURIComponent(checkout)}`}
                className="inline-flex items-center gap-2 rounded-full bg-light-primary px-7 py-3.5 text-label-lg text-light-on-primary shadow-sm transition-[scale,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-95"
              >
                {isId ? "Pilih Pohon Pro" : "Choose Pohon Pro"}
                <Icon name="arrow_forward" size={16} />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-full border border-light-outline-variant bg-tunas-cream px-7 py-3.5 text-label-lg text-light-on-surface"
              >
                {isId ? "Segera hadir" : "Coming soon"}
              </button>
            )}
            <a
              href="#pratinjau"
              className="text-label-lg text-light-primary underline-offset-4 hover:underline"
            >
              {isId ? "atau coba 3 skenario gratis dulu" : "or try 3 free scenarios first"}
            </a>
          </div>

          <div className="flex flex-col gap-6 border-t border-light-outline-variant bg-light-surface-container-low p-7 sm:p-10 md:border-l md:border-t-0">
            <div className="flex flex-col gap-4">
              <p className="text-title-md text-light-on-surface">{isId ? "Yang kamu dapat" : "What you get"}</p>
              <ul className="flex flex-col gap-3">
                {PRO_FEATURES[locale].map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-body-md text-light-on-surface">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
                      <Icon name="check" size={12} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-4">
              <p className="text-label-lg text-light-on-surface">
                {isId ? "Selalu gratis" : "Always free"}
              </p>
              <p className="text-body-sm text-light-on-surface-variant">
                {isId
                  ? "45 skenario, laporan 12 dimensi, peta 16 profesi, daftar target, dan direktori peluang."
                  : "45 scenarios, the 12-dimension report, the 16-profession map, your goal list, and the opportunity directory."}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
