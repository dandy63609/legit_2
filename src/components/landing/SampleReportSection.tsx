"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { SAMPLE_RESULT } from "@/data/sampleResult";
import { TREE_MAP } from "@/data/trees";
import { MatchCard, REPORT_CARD, StrengthsCard } from "@/components/report/ReportCards";
import { Reveal } from "@/components/motion/Reveal";
import { StartTestLink } from "@/components/landing/StartTestLink";
import { Icon } from "@/components/ui/Icon";

export function SampleReportSection() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";
  const tree = TREE_MAP[SAMPLE_RESULT.primaryTreeId];

  return (
    <section
      id="contoh-hasil"
      className="scroll-mt-16 bg-light-surface-container-low py-16 lg:py-24"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6">
        <Reveal className="flex max-w-2xl flex-col gap-3">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
            {isId
              ? "Hasilnya menjelaskan kenapa profesi itu dekat denganmu"
              : "Your result explains why a profession is close to you"}
          </h2>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {isId
              ? "Contoh laporan dari satu set jawaban uji. Ini alat refleksi minat, bukan diagnosis atau jaminan karier."
              : "A sample report from one set of test answers. It's a reflection tool, not a diagnosis or a career guarantee."}
          </p>
        </Reveal>

        <div className="flex flex-col gap-5">
          <Reveal from="scale">
            <MatchCard result={SAMPLE_RESULT} locale={locale} />
          </Reveal>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Reveal className="grid">
              <StrengthsCard result={SAMPLE_RESULT} locale={locale} />
            </Reveal>
            <Reveal delay={0.1} className="grid">
              <article className={`flex flex-col gap-5 p-6 sm:p-7 ${REPORT_CARD}`}>
                <div>
                  <h3 className="text-title-lg text-light-on-surface">
                    {isId ? "Langkah merawat pohonmu" : "Ways to care for your tree"}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant">
                    {isId
                      ? "Bisa langsung dimulai selama masih kuliah"
                      : "Things you can start while still studying"}
                  </p>
                </div>
                <ul className="flex flex-col gap-3">
                  {tree.careTips[locale].map((tip) => (
                    <li
                      key={tip}
                      className="flex gap-3 rounded-md bg-light-surface-variant/60 px-4 py-3 text-body-md text-light-on-surface"
                    >
                      <Icon name="eco" size={18} className="mt-0.5 shrink-0 text-light-primary" />
                      {tip}
                    </li>
                  ))}
                </ul>
                <p className="border-t border-light-outline-variant pt-4 text-body-sm text-light-on-surface-variant">
                  <span className="font-semibold text-light-secondary">
                    {isId ? "Perlu diwaspadai:" : "Watch out for:"}
                  </span>{" "}
                  {tree.watchOuts[locale][0]}
                </p>
              </article>
            </Reveal>
          </div>
        </div>

        <Reveal className="flex flex-col items-center gap-3 text-center">
          <StartTestLink className="px-8 py-3.5">
            {isId ? "Mulai 45 skenario, gratis" : "Start the 45 scenarios, free"}
          </StartTestLink>
          <p className="text-body-sm text-light-on-surface-variant">
            {isId
              ? "Sekitar 12 menit, dan bisa dilanjutkan kapan saja."
              : "About 12 minutes, and you can continue anytime."}
            {!currentUser && (isId ? " Perlu akun gratis." : " Needs a free account.")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
