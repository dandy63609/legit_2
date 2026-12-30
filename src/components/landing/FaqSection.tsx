"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { FREE_FEATURES } from "@/data/premium/offer";
import { PRO_OPEN } from "@/lib/pro";
import { Reveal } from "@/components/motion/Reveal";
import { StartTestLink } from "@/components/landing/StartTestLink";
import { Icon } from "@/components/ui/Icon";

const FAQ_ITEMS = [
  {
    q: { id: "Bagaimana cara kerjanya?", en: "How does it work?" },
    a: {
      id: "Kamu menjawab 45 skenario kampus. Jawabanmu membentuk pola kerja, lalu polamu dibandingkan dengan 16 profesi hukum.",
      en: "You answer 45 campus scenarios. Your answers form a work pattern, which is compared with 16 legal professions.",
    },
  },
  {
    q: { id: "Apa yang gratis?", en: "What is free?" },
    a: {
      id: `${FREE_FEATURES.id} Yang berbayar hanya Premium, dan itu pilihanmu.`,
      en: `${FREE_FEATURES.en} Only Premium is paid, and it's optional.`,
    },
  },
  {
    q: { id: "Apa bedanya Premium?", en: "What does Premium add?" },
    a: {
      id: "Tes gratis menunjukkan tiga profesi yang dekat denganmu. Tes Premium bertanya langsung tentang pekerjaannya untuk memilih satu dari tiga, lalu membantumu menyiapkan diri lewat peta jalan karier, CV, dan peluang yang sesuai.",
      en: "The free test shows three professions close to you. The Premium test asks directly about the work to choose one of the three, then helps you prepare with a career roadmap, a CV and matching opportunities.",
    },
  },
  {
    q: { id: "Cocok untuk mahasiswa baru?", en: "Does it suit new students?" },
    a: {
      id: "Cocok. Kamu tidak perlu hafal istilah hukum.",
      en: "Yes. You don't need to know legal terms.",
    },
  },
  {
    q: { id: "Bagaimana cara bayar Premium?", en: "How do I pay for Premium?" },
    a: PRO_OPEN
      ? {
          id: "Bayar sekali untuk 1 atau 12 bulan lewat Midtrans, misalnya dengan QRIS, GoPay, atau transfer bank. Tidak ada perpanjangan otomatis.",
          en: "Pay once for 1 or 12 months through Midtrans, for example with QRIS, GoPay, or a bank transfer. Nothing renews automatically.",
        }
      : {
          id: "Sekarang belum bisa. Nanti kamu bayar sekali untuk 1 atau 12 bulan.",
          en: "You can't yet. Later you'll pay once for 1 or 12 months.",
        },
  },
];

export function FaqSection() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="w-full scroll-mt-16 bg-light-background py-16"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-6 lg:grid-cols-12 lg:gap-12">
        <Reveal className="flex flex-col gap-8 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-label-sm tracking-wider text-light-primary uppercase">
              <Icon name="eco" size={14} />
              {isId ? "Tanya & Jawab" : "Questions & Answers"}
            </span>
            <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
              {isId
                ? "Yang perlu kamu tahu sebelum mulai"
                : "What to know before you start"}
            </h2>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              {isId
                ? "Cara kerja tesnya, waktu yang dibutuhkan, dan apa saja yang gratis."
                : "How the test works, how long it takes, and what is free."}
            </p>
          </div>

          <div className="flex max-w-md flex-col items-start gap-4 rounded-xl border border-light-outline-variant bg-tunas-cream p-6">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {isId ? "Masih ada pertanyaan?" : "Still have questions?"}
              </h3>
              <p className="text-body-sm text-light-on-surface-variant text-pretty">
                {isId
                  ? "Cara paling cepat untuk tahu adalah mencobanya. Sekitar 12 menit, dan progresmu tersimpan."
                  : "The quickest way to find out is to try it. About 12 minutes, and your progress is saved."}
                {!currentUser && (isId ? " Perlu akun gratis." : " Needs a free account.")}
              </p>
            </div>
            <StartTestLink>
              {isId ? "Mulai tes lengkap, gratis" : "Start the full test, free"}
            </StartTestLink>
          </div>
        </Reveal>

        <div className="flex flex-col gap-3.5 lg:col-span-7">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <Reveal key={item.q.id} delay={idx * 0.05}>
                <div
                  className={`overflow-hidden rounded-lg border border-l-4 border-light-outline-variant transition-colors duration-120 ${
                    open
                      ? "border-l-light-primary bg-light-surface-container-low"
                      : "bg-light-surface"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`faq-panel-${idx}`}
                      onClick={() => setOpenIdx(open ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left font-display text-title-lg text-light-on-surface"
                    >
                      <span className="flex items-baseline gap-4">
                        <span
                          aria-hidden="true"
                          className="font-mono text-label-sm text-light-primary"
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {item.q[locale]}
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-120 ${
                          open
                            ? "bg-light-primary text-light-on-primary"
                            : "bg-light-surface-container-high text-light-on-surface"
                        }`}
                      >
                        <Icon
                          name="expand_more"
                          size={16}
                          className={`transition-transform duration-160 ${open ? "rotate-180" : ""}`}
                        />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${idx}`}
                    className="legit-accordion"
                    data-open={open ? "true" : "false"}
                    inert={!open}
                  >
                    <div>
                      <p className="pb-5 pl-[60px] pr-6 text-body-sm leading-relaxed text-light-on-surface-variant text-pretty">
                        {item.a[locale]}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
