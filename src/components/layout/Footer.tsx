"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import type { BilingualText } from "@/types/legit";

interface FooterLink {
  label: BilingualText;
  href: string;
}

// Only pages and sections that exist. Add privacy, terms, etc. here once built.
const COLUMNS: { title: BilingualText; items: FooterLink[] }[] = [
  {
    title: { id: "Jelajahi", en: "Explore" },
    items: [
      { label: { id: "Uji Insting", en: "Instinct Test" }, href: "/#pratinjau" },
      { label: { id: "16 Pohon Profesi", en: "16 Career Trees" }, href: "/#profesi" },
      { label: { id: "Peluang Terkurasi", en: "Curated Picks" }, href: "/#peluang" },
      { label: { id: "Paket & Akses", en: "Plans & Access" }, href: "/#paket" },
    ],
  },
  {
    title: { id: "Mulai", en: "Get Started" },
    items: [
      { label: { id: "45 Skenario", en: "45 Scenarios" }, href: "/quiz" },
      { label: { id: "Lomba & Sertifikasi", en: "Opportunities" }, href: "/opportunities" },
      { label: { id: "Masuk", en: "Sign In" }, href: "/auth" },
    ],
  },
  {
    title: { id: "Bantuan", en: "Help" },
    items: [
      { label: { id: "Tanya & Jawab", en: "Q&A" }, href: "/#faq" },
      { label: { id: "Kenali Tunas", en: "Meet Tunas" }, href: "/#top" },
    ],
  },
];

export function Footer() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";

  return (
    <footer className="relative isolate w-full overflow-hidden bg-light-background pt-20 text-light-on-surface md:pt-28">
      {/* Misty hills, fading in from the page above */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <img
          src="/images/footer_hills.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-bottom"
        />
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-light-background via-light-background/80 to-transparent" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Glass panel keeps every link readable over the photo */}
        <div className="grid grid-cols-1 gap-10 rounded-[28px] border border-white/70 bg-white/60 p-6 shadow-[0_24px_60px_-28px_rgba(30,27,22,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-light-primary/10 backdrop-blur-xl backdrop-saturate-150 sm:p-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-start lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/legit-emblem-small.webp"
                alt=""
                loading="lazy"
                className="h-9 w-9 object-contain"
              />
              <span className="font-headline text-title-lg tracking-tight">Legit</span>
            </div>
            <p className="mt-5 max-w-md font-display text-display-md-mobile text-balance md:text-headline-lg">
              {isId
                ? "Setiap karier hukum berawal dari satu tunas."
                : "Every legal career starts with a single sprout."}
            </p>
            <p className="mt-3 max-w-sm text-body-md text-light-on-surface-variant text-pretty">
              {isId
                ? "45 skenario kampus, 16 pohon profesi, dan peluang terkurasi untuk mengenali arah karier hukummu."
                : "45 campus scenarios, 16 career trees, and curated opportunities to help you find your direction in law."}
            </p>
            <Link
              href={currentUser ? "/dashboard" : "/auth?mode=register"}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-light-primary px-6 py-3 text-label-lg text-light-on-primary transition-[transform,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-95"
            >
              {currentUser
                ? isId
                  ? "Buka Dashboard"
                  : "Open Dashboard"
                : isId
                  ? "Mulai Gratis"
                  : "Start Free"}
              <Icon name="arrow_forward" size={16} />
            </Link>
          </div>

          <nav
            aria-label={isId ? "Tautan footer" : "Footer links"}
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-6 lg:pt-2"
          >
            {COLUMNS.map((col) => (
              <div key={col.title.id}>
                <h2 className="font-mono text-label-sm tracking-wider text-light-primary uppercase">
                  {col.title[locale]}
                </h2>
                <ul className="mt-3 flex flex-col">
                  {col.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-block py-1.5 text-body-md underline-offset-4 transition-colors duration-120 hover:text-light-primary hover:underline"
                      >
                        {item.label[locale]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Wordmark standing in the hills, with Tunas reading on top */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mx-auto mt-16 flex w-fit select-none justify-center font-display text-[clamp(150px,30vw,400px)] font-semibold leading-[0.8] tracking-[-0.04em] md:mt-20"
      >
        <Reveal className="relative">
          {/* Sized in em so Tunas stays seated on the letters at every width */}
          <img
            src="/images/tunas-reading-small.webp"
            alt=""
            loading="lazy"
            className="absolute bottom-[0.47em] left-[35%] h-[0.38em] w-[0.38em] object-contain drop-shadow-md"
          />
          <span className="bg-gradient-to-b from-white via-white/90 to-white/25 bg-clip-text pr-[0.04em] text-transparent">
            Legit
          </span>
        </Reveal>
      </div>

      <div className="relative border-t border-white/60 bg-white/55 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-x-6 gap-y-2 px-6 py-4 text-center text-label-sm text-light-on-surface-variant md:flex-row md:justify-between md:text-left">
          <p>© 2026 Legit · {isId ? "Hak cipta dilindungi" : "All rights reserved"}</p>
          <p>
            {isId
              ? "Alat refleksi minat, bukan diagnosis psikologis"
              : "A reflection tool, not a psychological diagnosis"}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0 })}
            className="inline-flex cursor-pointer items-center gap-1.5 py-1 font-semibold text-light-on-surface transition-colors duration-120 hover:text-light-primary"
          >
            {isId ? "Kembali ke atas" : "Back to top"}
            <Icon name="arrow_upward" size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
