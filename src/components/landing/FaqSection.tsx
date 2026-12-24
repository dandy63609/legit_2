"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { PRO_OPEN } from "@/lib/pro";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";

const FAQ_ITEMS = [
  {
    q: {
      id: "Bagaimana cara kerja Pohon Karier Hukum di Legit?",
      en: "How does the Legal Career Tree work at Legit?",
    },
    a: {
      id: "Kamu akan menjawab 45 skenario kampus realistis bersama Tunas. Dari setiap pilihan, sistem memetakan kecenderunganmu pada 12 dimensi kerja hukum dan mencocokkannya dengan 16 profesi hukum di Indonesia.",
      en: "You answer 45 realistic campus scenarios with Tunas. Each choice maps your tendencies across 12 legal work dimensions and matches them with 16 legal professions in Indonesia.",
    },
  },
  {
    q: {
      id: "Apakah tes ini gratis untuk mahasiswa hukum?",
      en: "Is it free for law students?",
    },
    a: {
      id: "Ya. Seluruh 45 skenario, laporan pohon profesi, dan direktori lomba maupun sertifikasi gratis. Yang berbayar hanya Pohon Pro, yaitu kurikulum pribadi dan chatbot Tunas, dan itu pilihanmu.",
      en: "Yes. All 45 scenarios, your career tree report, and the directory of competitions and certifications are free. Only Pohon Pro, the personal curriculum and Tunas chatbot, is paid, and it's optional.",
    },
  },
  {
    q: {
      id: "Bagaimana cara membayar Pohon Pro?",
      en: "How do I pay for Pohon Pro?",
    },
    a: PRO_OPEN
      ? {
          id: "Kamu membayar sekali untuk 1 atau 12 bulan lewat Midtrans, misalnya dengan QRIS, GoPay, atau transfer bank. Tidak ada perpanjangan otomatis. Kurikulum yang sudah dibuat tetap bisa kamu baca setelah masa aktif habis.",
          en: "You pay once for 1 or 12 months through Midtrans, for example with QRIS, GoPay, or a bank transfer. Nothing renews automatically. You can still read your curriculum after your access ends.",
        }
      : {
          id: "Pohon Pro segera hadir, jadi belum bisa dibayar sekarang. Nanti kamu membayar sekali untuk 1 atau 12 bulan, tanpa perpanjangan otomatis.",
          en: "Pohon Pro is coming soon, so you can't pay for it yet. You will pay once for 1 or 12 months, with no automatic renewal.",
        },
  },
  {
    q: {
      id: "Apakah hasilnya merupakan diagnosis psikologis resmi?",
      en: "Is the result an official psychological diagnosis?",
    },
    a: {
      id: "Bukan. Profil 16 profesi di Legit disusun dari literatur karier hukum sebagai alat refleksi minat mahasiswa, bukan diagnosis psikologis klinis atau sertifikasi profesi resmi.",
      en: "No. Legit's 16 profession profiles are based on legal career literature as a reflection tool for students, not a clinical diagnosis or official professional certification.",
    },
  },
  {
    q: {
      id: "Berapa lama waktu yang dibutuhkan untuk selesai?",
      en: "How long does it take?",
    },
    a: {
      id: "Rata-rata hanya sekitar 12 menit. Progresmu juga tersimpan otomatis sehingga kamu bisa melanjutkan kapan saja dari dashboard.",
      en: "About 12 minutes on average. Your progress is saved automatically, so you can continue anytime from the dashboard.",
    },
  },
  {
    q: {
      id: "Apakah cocok untuk mahasiswa baru atau career shifter?",
      en: "Is it suitable for new students or career shifters?",
    },
    a: {
      id: "Sangat cocok. Skenario dirancang dengan bahasa yang mudah dipahami oleh mahasiswa baru yang baru mengenal dunia hukum maupun lulusan yang ingin mengeksplorasi jalur karier baru.",
      en: "Absolutely. The scenarios use plain language for students new to law as well as graduates exploring a new career path.",
    },
  },
];

export function FaqSection() {
  const { locale } = useApp();
  const isId = locale === "id";
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="w-full scroll-mt-16 border-t border-light-outline-variant/60 bg-light-background py-16"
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
                ? "Jawaban jelas untuk perjalanan hukummu"
                : "Clear answers for your legal journey"}
            </h2>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              {isId
                ? "Penjelasan singkat soal cara kerja 45 skenario, akurasi pemetaan 16 profesi, dan akses gratis Legit."
                : "A short guide to the 45 scenarios, how the 16 professions are matched, and free access to Legit."}
            </p>
          </div>

          <div className="flex max-w-md flex-col items-start gap-4 rounded-xl border border-light-outline-variant bg-tunas-cream p-6">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {isId ? "Masih ada pertanyaan?" : "Still have questions?"}
              </h3>
              <p className="text-body-sm text-light-on-surface-variant text-pretty">
                {isId
                  ? "Butuh kejelasan sebelum mulai? Coba langsung 45 skenario bersama Tunas atau buka panduan lengkap kami."
                  : "Need clarity before you start? Try the 45 scenarios with Tunas or open our full guide."}
              </p>
            </div>
            <a
              href="#pratinjau"
              className="inline-flex items-center gap-3 rounded-lg bg-light-primary py-2 pl-2 pr-5 text-label-lg text-light-on-primary shadow-sm transition-colors duration-120 hover:bg-light-primary-container"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-light-surface text-light-primary">
                <Icon name="arrow_forward" size={16} />
              </span>
              {isId ? "Mulai Refleksi Gratis" : "Start Free Reflection"}
            </a>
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
