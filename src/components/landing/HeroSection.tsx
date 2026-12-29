"use client";

import React, { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";

/** 1px transparent image: stops the browser fetching artwork for the other layout. */
const BLANK =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** The title artwork: the same lettering in both languages, on one line for desktop and two for phones. */
const TITLE = {
  id: {
    desktop: "/images/hero_title_desktop.png",
    phone: "/images/hero_title_id_mobile.webp",
  },
  en: {
    desktop: "/images/hero_title_en_desktop.webp",
    phone: "/images/hero_title_en_mobile.webp",
  },
};

/** Where the page vine takes over: the tip of the ivy hanging from the scale, then the artwork's width. */
const VINE_START = "0.012 0.579 830";

const STATUE_ALT = {
  id: "Patung Dewi Keadilan berbalut lumut dan akar pohon hukum",
  en: "Lady Justice statue wrapped in moss and tree roots",
};

function TunasFace({
  strokeWidth,
  className,
  leftPupilRef,
  rightPupilRef,
}: {
  strokeWidth: number;
  className: string;
  leftPupilRef?: React.Ref<SVGCircleElement>;
  rightPupilRef?: React.Ref<SVGCircleElement>;
}) {
  const line = { stroke: "#3D2817", strokeWidth };
  return (
    <svg viewBox="0 0 176 122" fill="none" aria-hidden="true" className={className}>
      <path
        d="M88 42C82 28 60 12 40 16C46 34 64 44 84 44"
        fill="#5A8F44"
        strokeLinejoin="round"
        {...line}
      />
      <path
        d="M88 42C94 28 116 12 136 16C130 34 112 44 92 44"
        fill="#4A7C3A"
        strokeLinejoin="round"
        {...line}
      />
      <path d="M88 52V40" stroke="#3E6B30" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M26 122C26 84 52 50 88 50C124 50 150 84 150 122Z"
        fill="#FAF4DF"
        strokeLinejoin="round"
        {...line}
      />
      <circle cx="62" cy="98" r="19" fill="#FFFFFF" {...line} />
      <circle ref={leftPupilRef} cx="62" cy="98" r="7.5" fill="#2B1B0E" />
      <circle cx="114" cy="98" r="19" fill="#FFFFFF" {...line} />
      <circle ref={rightPupilRef} cx="114" cy="98" r="7.5" fill="#2B1B0E" />
      <path d="M81 97C85 93 91 93 95 97" strokeLinecap="round" {...line} />
    </svg>
  );
}

function GroveSilhouette({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 360"
      fill="none"
      className={`pointer-events-none absolute bottom-0 h-auto w-80 text-light-primary/15 ${className}`}
    >
      <path d="M24 360C28 280 42 200 72 130" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
      <path
        d="M38 260C82 232 132 218 188 222M52 190C88 158 134 142 182 146"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M18 350C6 290 14 235 44 196C48 250 38 302 18 350ZM58 356C52 304 72 256 108 228C104 276 86 322 58 356Z"
        fill="currentColor"
      />
      <ellipse cx="182" cy="146" rx="24" ry="11" transform="rotate(-10 182 146)" fill="currentColor" />
      <ellipse cx="138" cy="134" rx="20" ry="9" transform="rotate(18 138 134)" fill="currentColor" />
      <ellipse cx="188" cy="222" rx="22" ry="10" transform="rotate(10 188 222)" fill="currentColor" />
    </svg>
  );
}

export function HeroSection() {
  const { locale } = useApp();
  const isId = locale === "id";
  const heroRef = useRef<HTMLElement>(null);
  const leftPupilRef = useRef<SVGCircleElement>(null);
  const rightPupilRef = useRef<SVGCircleElement>(null);

  // Tunas's eyes follow the cursor. Writes transforms directly: no re-renders.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const handleMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
      const tr = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
      if (leftPupilRef.current) leftPupilRef.current.style.transform = tr;
      if (rightPupilRef.current) rightPupilRef.current.style.transform = tr;
    };

    hero.addEventListener("pointermove", handleMove, { passive: true });
    return () => hero.removeEventListener("pointermove", handleMove);
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-gradient-to-b from-light-surface-variant via-light-surface-container-low to-light-background text-light-on-surface"
    >
      <h1 className="sr-only">
        {isId ? "Temukan Pohon Hukummu" : "Find Your Legal Career Tree"}
      </h1>

      <img
        src="/images/hero_forest-soft.webp"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-10 mix-blend-multiply lg:opacity-[0.07]"
      />

      {/* ---------- Mobile & tablet: Statue Var 1B-6 ---------- */}
      <div className="relative flex min-h-[880px] flex-col justify-between pt-20 lg:hidden">
        <div className="relative z-20 mx-auto flex w-full max-w-md flex-col items-center gap-4 px-5 pt-2 text-center font-jakarta">
          <div className="flex flex-col items-center gap-2">
            <picture>
              <source media="(min-width: 1024px)" srcSet={BLANK} />
              <img
                src={TITLE[locale].phone}
                alt=""
                width={1080}
                height={321}
                className="h-auto w-full max-w-[336px] select-none"
              />
            </picture>

            <div className="mx-auto flex max-w-[300px] flex-col gap-0.5 pt-1">
              <p className="text-[23px] leading-tight font-semibold text-light-on-surface text-balance">
                {isId ? "Kuliah hukum, nanti mau jadi apa?" : "Studying law, but what comes next?"}
              </p>
              <p className="text-[13.5px] leading-relaxed text-light-on-surface-variant text-pretty">
                {isId
                  ? "Cari tahu lewat tes karier gratis, sekitar 12 menit. Lihat profesi hukum yang paling dekat denganmu."
                  : "Find out with a free career test, about 12 minutes. See which legal profession is closest to you."}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center justify-center gap-2 pt-0.5">
            <TunasFace strokeWidth={4} className="h-[19px] w-[26px]" />
            <span className="text-label-sm font-semibold text-light-primary">
              {isId ? "Tunas · Mentor Karier" : "Tunas · Career Mentor"}
            </span>
          </div>

          <div className="flex w-full flex-col items-center gap-1.5">
            <a
              href="#pratinjau"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3.5 text-label-lg tracking-wide text-light-on-primary shadow-sm transition-[scale,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-95"
            >
              {isId ? "Coba 3 skenario" : "Try 3 scenarios"}
              <Icon name="arrow_forward" size={16} />
            </a>
            <span className="text-label-sm text-light-on-surface-variant tabular-nums">
              {isId ? "Gratis, tanpa daftar" : "Free, no sign-up"}
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-1 flex w-full flex-1 items-end justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 h-[416px] w-[316px] rounded-t-full bg-gradient-to-b from-light-surface/70 via-light-surface/35 to-transparent"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 480 480"
            fill="none"
            stroke="currentColor"
            preserveAspectRatio="xMidYMax slice"
            className="pointer-events-none absolute inset-0 h-full w-full text-light-primary"
          >
            <path d="M-24 480V196C-24 134 22 88 80 88C138 88 184 134 184 196V480M296 480V196C296 134 342 88 400 88C458 88 504 134 504 196V480" strokeOpacity="0.11" strokeWidth="1.25" />
            <path d="M96 480V190C96 96 160 36 240 36C320 36 384 96 384 190V480" strokeOpacity="0.2" strokeWidth="1.5" />
            <circle cx="240" cy="186" r="108" strokeOpacity="0.14" strokeWidth="1.2" />
            <path d="M0 196H480M170 196V480" strokeOpacity="0.09" />
          </svg>
          <img
            data-vine-start={VINE_START}
            src="/images/hero_statue.webp"
            alt={STATUE_ALT[locale]}
            width={830}
            height={1278}
            fetchPriority="high"
            className="legit-hero-rise relative z-10 h-auto w-[308px] drop-shadow-md"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-light-background via-light-background/85 to-transparent"
          />
          <a
            href="#profesi"
            className="absolute bottom-4 z-30 inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface/95 px-3.5 py-2 font-jakarta text-label-sm text-light-on-surface shadow-sm transition-colors duration-120 hover:border-light-primary/40"
          >
            <Icon name="park" size={14} className="text-light-primary" />
            {isId ? "Jelajahi 16 Pohon Profesi" : "Explore 16 Career Trees"}
            <Icon name="expand_more" size={14} className="text-light-on-surface-variant" />
          </a>
        </div>
      </div>

      {/* ---------- Desktop: Title Var 1 ---------- */}
      <div className="relative hidden pb-12 pt-[440px] lg:block">
        <div className="pointer-events-none absolute inset-0">
          <GroveSilhouette className="left-0" />
          <GroveSilhouette className="right-0 -scale-x-100" />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
          <img
            data-vine-start={VINE_START}
            src="/images/hero_statue.webp"
            alt={STATUE_ALT[locale]}
            width={830}
            height={1278}
            className="legit-hero-rise h-auto w-full max-w-sm drop-shadow-md"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-light-background via-light-background/80 to-transparent"
        />

        <div className="relative z-20 mx-auto flex max-w-6xl flex-col px-6">
          <div className="grid grid-cols-12 items-end gap-6 pb-6 font-jakarta">
            <div className="col-span-4 flex flex-col items-start gap-2">
              <div className="flex items-end gap-3">
                <TunasFace
                  strokeWidth={3}
                  className="h-[54px] w-[72px]"
                  leftPupilRef={leftPupilRef}
                  rightPupilRef={rightPupilRef}
                />
                <span className="pb-1 text-label-sm font-semibold text-light-primary">
                  {isId ? "Tunas · Mentor Karier" : "Tunas · Career Mentor"}
                </span>
              </div>
              <p className="max-w-xs text-[30px] leading-tight font-semibold text-light-on-surface text-balance">
                {isId ? "Kuliah hukum, nanti mau jadi apa?" : "Studying law, but what comes next?"}
              </p>
              <p className="max-w-[240px] text-body-sm text-light-on-surface text-pretty xl:max-w-xs">
                {isId
                  ? "Cari tahu lewat tes karier gratis, sekitar 12 menit. Lihat profesi hukum yang paling dekat denganmu."
                  : "Find out with a free career test, about 12 minutes. See which legal profession is closest to you."}
              </p>
            </div>

            <div className="col-span-4 col-start-9 flex flex-col items-end gap-2">
              <a
                href="#pratinjau"
                className="inline-flex items-center justify-center rounded-full bg-light-primary px-8 py-3.5 text-label-lg tracking-wide text-light-on-primary shadow-sm transition-[scale,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-95"
              >
                {isId ? "Coba 3 skenario" : "Try 3 scenarios"}
              </a>
              <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                {isId
                  ? "Gratis, tanpa daftar"
                  : "Free, no sign-up"}
              </span>
            </div>
          </div>

          <div className="pointer-events-none flex w-full select-none flex-col items-center gap-1 pt-2 text-center">
            <picture className="w-full">
              <source media="(max-width: 1023px)" srcSet={BLANK} />
              <img
                src={TITLE[locale].desktop}
                alt=""
                width={2200}
                height={230}
                className="mx-auto h-auto w-full max-w-[1160px] drop-shadow-sm"
              />
            </picture>
            <svg aria-hidden="true" viewBox="0 0 320 24" fill="none" className="mt-1 h-auto w-80 text-tunas-leaf/55">
              <path
                d="M12 14C72 14 116 12 146 12M308 14C248 14 204 12 174 12"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <ellipse cx="94" cy="8" rx="11" ry="4" transform="rotate(-14 94 8)" fill="currentColor" />
              <ellipse cx="226" cy="8" rx="11" ry="4" transform="rotate(14 226 8)" fill="currentColor" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
