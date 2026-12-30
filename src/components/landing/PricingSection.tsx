"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { GlassThumb } from "@/components/motion/GlassThumb";
import { Reveal } from "@/components/motion/Reveal";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { gridCell } from "@/components/motion/SlidingThumb";
import { Icon } from "@/components/ui/Icon";
import { FREE_FEATURES, PREMIUM_FEATURES } from "@/data/premium/offer";
import { formatRupiah, PRO_OPEN, PRO_PLANS, type ProPlanId } from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

const PERIODS: { id: ProPlanId; label: BilingualText }[] = [
  { id: "monthly", label: { id: "1 bulan", en: "1 month" } },
  { id: "yearly", label: { id: "12 bulan", en: "12 months" } },
];

const yearlySaving = Math.round(
  (1 - PRO_PLANS.yearly.amount / (PRO_PLANS.monthly.amount * PRO_PLANS.yearly.months)) * 100
);

export function PricingSection() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";
  const [plan, setPlan] = useState<ProPlanId>("monthly");
  const { amount, months } = PRO_PLANS[plan];
  const yearly = plan === "yearly";
  const checkout = `/premium?plan=${plan}`;

  return (
    <section
      id="paket"
      className="w-full scroll-mt-16 bg-light-background py-16 lg:py-24"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 sm:px-6">
        <Reveal className="flex max-w-xl flex-col items-center gap-3 text-center">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
            {isId ? "Yang kamu dapat di Legit" : "What you get with Legit"}
          </h2>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {isId
              ? "Tes gratis menemukan tiga profesi yang dekat denganmu. Premium membantumu memilih satu dan menyiapkan diri."
              : "The free test finds three professions close to you. Premium helps you choose one and prepare for it."}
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
            <h3 className="font-headline text-headline-md text-light-primary">Premium</h3>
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
                {isId ? "Pilih Premium" : "Choose Premium"}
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
                {PREMIUM_FEATURES.map((feature) => (
                  <li key={feature.id} className="flex items-start gap-3 text-body-md text-light-on-surface">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
                      <Icon name="check" size={12} />
                    </span>
                    {feature[locale]}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-4">
              <p className="text-label-lg text-light-on-surface">
                {isId ? "Gratis" : "Free"}
              </p>
              <p className="text-body-sm text-light-on-surface-variant">
                {FREE_FEATURES[locale]}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal className="flex w-full flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface p-7 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-10">
          <div className="flex flex-col gap-1">
            <h3 className="font-headline text-headline-md text-light-tertiary">Diamond</h3>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              {isId
                ? "Semua isi Premium, ditambah satu sesi konsultasi 45-60 menit dengan praktisi hukum."
                : "Everything in Premium, plus one 45-60 minute consultation with a legal practitioner."}
            </p>
          </div>
          <span className="shrink-0 self-start rounded-full bg-tunas-cream px-5 py-2.5 text-label-lg text-light-tertiary sm:self-center">
            {isId ? "Segera hadir" : "Coming soon"}
          </span>
        </Reveal>
      </div>
    </section>
  );
}
