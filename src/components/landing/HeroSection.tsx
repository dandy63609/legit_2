"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useApp } from "@/context/AppContext";
import { EASE_UI, SPRING_TUNAS_POP } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";
import { HeroForestWindCanvas } from "@/components/landing/HeroForestWindCanvas";

gsap.registerPlugin(ScrollTrigger);

const TUNAS_GREETINGS = {
  id: [
    "Arahkan kursor — mata Tunas ngikutin kamu!",
    "Halo Pejuang FH! Siap rawat pohon kariermu?",
    "45 cerita kampus santai — bukan ujian dosen kok!",
    "16 profesi hukum Indonesia menunggumu di bawah!",
  ],
  en: [
    "Move your cursor — Tunas's eyes follow you!",
    "Hey law student! Ready to grow your career tree?",
    "45 campus stories — zero textbook pressure!",
    "16 Indonesian legal professions await below!",
  ],
};

export function HeroSection() {
  const { locale } = useApp();
  const heroRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const leftPupilRef = useRef<SVGGElement>(null);
  const rightPupilRef = useRef<SVGGElement>(null);
  const [greetingIdx, setGreetingIdx] = useState(0);
  const [tunasBump, setTunasBump] = useState(0);

  // Signature Moment A: GSAP backdrop settle + Desktop-only ScrollTrigger Parallax
  useGSAP(
    () => {
      if (!bgRef.current || !heroRef.current) return;
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            bgRef.current,
            { scale: 1.05, opacity: 0.92 },
            { scale: 1, opacity: 1, duration: 0.65, ease: "power2.out" }
          );
          gsap.to(bgRef.current, {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.4,
            },
          });
        }
      );

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  // Zero-re-render pointermove eye tracking via direct DOM transform
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const handleMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const dx = Math.max(-5, Math.min(5, nx * 5));
      const dy = Math.max(-3.5, Math.min(3.5, ny * 3.5));
      const tr = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      if (leftPupilRef.current) leftPupilRef.current.style.transform = tr;
      if (rightPupilRef.current) rightPupilRef.current.style.transform = tr;
    };

    hero.addEventListener("pointermove", handleMove, { passive: true });
    return () => hero.removeEventListener("pointermove", handleMove);
  }, []);

  const headlinePrefix =
    locale === "id"
      ? ["Biar", "nggak", "salah", "jalur,", "temukan"]
      : ["Find", "your", "true", "path,", "grow", "your"];
  const headlineAccent =
    locale === "id" ? "pohon hukummu!" : "legal career tree!";

  const greetings = TUNAS_GREETINGS[locale];

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[760px] w-full flex-col items-center justify-center overflow-hidden border-b border-light-outline-variant bg-light-background px-4 pb-20 pt-24 sm:min-h-[820px] sm:px-6 lg:min-h-[900px]"
    >
      {/* Full-bleed botanical green hills static fallback + LCP anchor */}
      <img
        ref={bgRef}
        src="/images/hero_forest.jpg"
        alt={
          locale === "id"
            ? "Ilustrasi hutan hijau rimbun dengan bukit dan pepohonan karier"
            : "Lush green botanical hills and career forest illustration"
        }
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-bottom"
      />

      {/* Interactive Wind-Blown Forest + Hover Particle Dissolution Canvas */}
      <HeroForestWindCanvas imageSrc="/images/hero_forest.jpg" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[4] h-36 bg-gradient-to-b from-light-background via-light-background/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-24 bg-gradient-to-t from-light-background via-light-background/55 to-transparent"
      />

      {/* Centered Hero Core (Figma max-w-2xl container with max-w-xl Hero Card) */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center">
        {/* Peeking Half-Face Tunas + Hook Text Card Unit (Figma exact width: max-w-xl / 576px) */}
        <div className="flex w-full max-w-xl flex-col items-center">
          {/* Peeking Half-Face Tunas Mascot stuck FLUSH to top border of Hook Card */}
          <motion.button
            type="button"
            key={tunasBump}
            initial={{ y: 18, scale: 0.94, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={SPRING_TUNAS_POP}
            onClick={() => {
              setGreetingIdx((i) => (i + 1) % greetings.length);
              setTunasBump((n) => n + 1);
            }}
            aria-label="Tunas mengintip di atas judul"
            className="relative z-20 -mb-[2px] block cursor-pointer select-none rounded-t-full leading-none focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <svg
              width="176"
              height="122"
              viewBox="0 0 176 122"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="block h-[96px] w-[138px] sm:h-[122px] sm:w-[176px]"
              aria-hidden="true"
            >
              {/* Left & Right Sprout Leaves */}
              <path
                d="M88 42C82 28 60 12 40 16C46 34 64 44 84 44"
                fill="#5A8F44"
                stroke="#3D2817"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M88 42C94 28 116 12 136 16C130 34 112 44 92 44"
                fill="#4A7C3A"
                stroke="#3D2817"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M88 52V40"
                stroke="#3E6B30"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Half-Face Cream Head (clipped flat & flush at bottom edge y=122) */}
              <path
                d="M26 122C26 84 52 50 88 50C124 50 150 84 150 122Z"
                fill="#FAF4DF"
                stroke="#3D2817"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Eyebrows */}
              <path
                d="M56 76C61 73 66 73 70 75"
                stroke="#3D2817"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M106 75C110 73 115 73 120 76"
                stroke="#3D2817"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Soft Blush Cheeks */}
              <ellipse cx="44" cy="112" rx="9" ry="5" fill="#E8A58B" opacity="0.55" />
              <ellipse cx="132" cy="112" rx="9" ry="5" fill="#E8A58B" opacity="0.55" />

              {/* Glasses Bridge & Temples */}
              <path d="M29 94H42" stroke="#3D2817" strokeWidth="3" strokeLinecap="round" />
              <path d="M134 94H147" stroke="#3D2817" strokeWidth="3" strokeLinecap="round" />
              <path
                d="M81 97C85 93 91 93 95 97"
                stroke="#3D2817"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Left Eye Lens + Cursor-Following Pupil */}
              <circle cx="62" cy="98" r="19" fill="#FFFFFF" stroke="#3D2817" strokeWidth="3" />
              <g
                ref={leftPupilRef}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <circle cx="62" cy="98" r="8" fill="#2B1B0E" />
                <circle cx="65" cy="95" r="2.5" fill="#FFFFFF" />
              </g>

              {/* Right Eye Lens + Cursor-Following Pupil */}
              <circle cx="114" cy="98" r="19" fill="#FFFFFF" stroke="#3D2817" strokeWidth="3" />
              <g
                ref={rightPupilRef}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <circle cx="114" cy="98" r="8" fill="#2B1B0E" />
                <circle cx="117" cy="95" r="2.5" fill="#FFFFFF" />
              </g>
            </svg>
          </motion.button>

          {/* Crisp White Hook Card flush underneath Tunas (Figma max-w-xl, rounded-2xl) */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.36, ease: EASE_UI }}
            className="relative z-10 flex w-full flex-col items-center gap-3.5 rounded-2xl border border-light-outline-variant bg-light-surface px-6 py-7 shadow-[0_14px_34px_-14px_rgba(30,27,22,0.16)] sm:px-8 sm:py-8"
          >
            <h1 className="font-serif-accent text-[32px] font-semibold leading-[1.16] tracking-tight text-light-on-surface text-balance sm:text-[48px] sm:leading-[1.14]">
              <span className="inline-flex flex-wrap justify-center gap-x-2">
                {headlinePrefix.map((word, idx) => (
                  <motion.span
                    key={word + idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.08 + idx * 0.04,
                      ease: EASE_UI,
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
              </span>{" "}
              <motion.span
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0.3, ease: EASE_UI }}
                className="font-script text-[1.24em] font-bold leading-none text-light-primary"
              >
                {headlineAccent}
              </motion.span>
            </h1>

            {/* Interactive Tunas hint pill */}
            <p className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-1 text-[12px] font-medium text-light-on-surface-variant">
              {greetings[greetingIdx]}
            </p>
          </motion.div>
        </div>

        {/* High-Contrast Pill CTA with Crisp White Outline Ring (Figma exact ring-2 ring-white) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.32, ease: EASE_UI }}
          className="flex flex-col items-center gap-5 pt-1"
        >
          <a
            href="#pratinjau"
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white bg-light-primary px-7 py-3.5 text-[14px] font-semibold text-white ring-2 ring-white/90 shadow-[0_14px_30px_-10px_rgba(20,45,14,0.48)] transition-[transform,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-[0.97]"
          >
            <span>
              {locale === "id"
                ? "Coba Pratinjau Interaktif"
                : "Try Interactive Preview"}
            </span>
            <Icon name="arrow_downward" size={16} />
          </a>

          {/* 3 Botanical Highlight Badges on crisp white pill bar (Desktop single pill, Mobile 3-col clean grid) */}
          <div className="grid w-full max-w-md grid-cols-3 gap-2 rounded-2xl border border-light-outline-variant bg-light-surface px-3 py-3 shadow-[0_10px_28px_-12px_rgba(30,27,22,0.14)] sm:flex sm:w-auto sm:max-w-none sm:items-center sm:justify-center sm:gap-7 sm:rounded-full sm:px-7 sm:py-3.5">
            {[
              {
                icon: "menu_book" as const,
                sub: locale === "id" ? "Refleksi" : "Reflection",
                val: locale === "id" ? "45 Peristiwa" : "45 Scenarios",
              },
              {
                icon: "forest" as const,
                sub: locale === "id" ? "Karier Hukum" : "Legal Careers",
                val: locale === "id" ? "16 Profesi" : "16 Trees",
              },
              {
                icon: "verified" as const,
                sub: locale === "id" ? "Akses Penuh" : "Full Access",
                val: locale === "id" ? "100% Gratis" : "100% Free",
              },
            ].map((pill) => (
              <div
                key={pill.val}
                className="flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-2.5 sm:text-left"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-light-surface-variant text-light-primary">
                  <Icon name={pill.icon} size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium leading-tight text-light-on-surface-variant">
                    {pill.sub}
                  </p>
                  <p className="text-[11px] font-semibold leading-tight text-light-on-surface sm:text-[13px]">
                    {pill.val}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
