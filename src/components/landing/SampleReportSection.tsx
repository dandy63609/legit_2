"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { SAMPLE_RESULT } from "@/data/sampleResult";
import { topThree } from "@/lib/topThree";
import { MatchCard, REPORT_CARD, StrengthsCard } from "@/components/report/ReportCards";
import { Reveal } from "@/components/motion/Reveal";
import { StartTestLink } from "@/components/landing/StartTestLink";
import { Icon } from "@/components/ui/Icon";

export function SampleReportSection() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";
  const three = topThree(SAMPLE_RESULT);

  return (
    <section
      id="contoh-hasil"
      className="scroll-mt-16 bg-light-surface-container-low py-16 lg:py-24"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6">
        <Reveal className="flex max-w-2xl flex-col gap-3">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
            {isId
              ? "Hasilnya seperti ini"
              : "Your result looks like this"}
          </h2>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {isId
              ? "Contoh dari jawaban uji. Ini alat refleksi minat, bukan diagnosis atau jaminan karier."
              : "A sample from test answers. It's a reflection tool, not a diagnosis or a career guarantee."}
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
                    {isId ? "Langkah awal tiap profesi" : "A first step for each profession"}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant">
                    {isId
                      ? "Bisa langsung dimulai selama masih kuliah"
                      : "Things you can start while still studying"}
                  </p>
                </div>
                <ul className="flex flex-col gap-3">
                  {three.map(({ tree }) => (
                    <li
                      key={tree.id}
                      className="flex gap-3 rounded-md bg-light-surface-variant/60 px-4 py-3 text-body-md text-light-on-surface"
                    >
                      <Icon name="eco" size={18} className="mt-0.5 shrink-0 text-light-primary" />
                      <span className="flex flex-col">
                        <span className="text-label-sm text-light-on-surface-variant">
                          {tree.profession[locale]}
                        </span>
                        {tree.careTips[locale][0]}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          </div>
        </div>

        <Reveal className="flex flex-col items-center gap-3 text-center">
          <StartTestLink className="px-8 py-3.5">
            {isId ? "Mulai tes lengkap, gratis" : "Start the full test, free"}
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
