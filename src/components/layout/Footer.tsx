"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";

interface BotanicalSpecimen {
  src: string;
  altId: string;
  altEn: string;
  objectPosition: string;
  baseScale?: string;
}

const PORTAL_SPECIMENS: BotanicalSpecimen[] = [
  {
    src: "/images/hero_forest_wave.jpg",
    altId: "Lanskap botani Legit melalui kaca beralur dalam cahaya pagi",
    altEn: "Legit botanical landscape seen through fluted glass in morning light",
    objectPosition: "72% 88%",
    baseScale: "scale-[1.42] origin-bottom",
  },
  {
    src: "/images/footer_meadow.jpg",
    altId: "Tunas membaca buku hukum di padang rumput hijau",
    altEn: "Tunas reading a law book in a sunlit green meadow",
    objectPosition: "49% 92%",
    baseScale: "scale-[1.48] origin-bottom",
  },
  {
    src: "/images/hero_forest.jpg",
    altId: "Lembah botani hijau Legit dalam cahaya pagi",
    altEn: "Lush green botanical hills of Legit in morning light",
    objectPosition: "center 90%",
    baseScale: "scale-[1.52] origin-bottom",
  },
  {
    src: "/images/tree_jati.jpg",
    altId: "Ilustrasi botani Pohon Jati — Jalur Korporasi & Tata Kelola",
    altEn: "Botanical Teak Tree illustration — Corporate & Governance Track",
    objectPosition: "center center",
    baseScale: "scale-100 origin-center",
  },
];

export function Footer() {
  const { locale, currentUser } = useApp();
  const isId = locale === "id";
  const ctaHref = currentUser ? "/dashboard" : "/auth";

  const frameRef = useRef<HTMLDivElement | null>(null);
  const [marqueePaused, setMarqueePaused] = useState(true);
  const [specimenIndex, setSpecimenIndex] = useState(0);

  // Auto-pause kinetic marquee when off-screen or tab hidden (/animation-performance)
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    let inView = false;

    const syncPause = () => {
      setMarqueePaused(!inView || document.hidden);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        syncPause();
      },
      { threshold: 0.02 }
    );
    observer.observe(el);

    document.addEventListener("visibilitychange", syncPause);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPause);
    };
  }, []);

  const handleCycleSpecimen = () => {
    setSpecimenIndex((prev) => (prev + 1) % PORTAL_SPECIMENS.length);
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const marqueeUnits = Array.from({ length: 4 });

  return (
    <footer className="relative w-full bg-light-background pb-6 pt-12 text-light-on-surface sm:pb-8 sm:pt-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:gap-5 sm:px-6">
        {/* 1. Centered Rounded Atmospheric Forest Glade CTA Card (Approved Reference Layout) */}
        <div className="relative flex min-h-[320px] w-full flex-col items-center justify-center overflow-hidden rounded-[28px] border border-light-outline-variant/60 bg-[#1B3315] px-6 py-14 text-center shadow-[0_20px_54px_-22px_rgba(24,48,18,0.34)] sm:min-h-[380px] sm:px-12 sm:py-16">
          <img
            src="/images/cta_forest_glade.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.05] object-cover object-center"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 72% 72% at 50% 48%, rgba(16, 36, 12, 0.52) 0%, rgba(16, 36, 12, 0.34) 65%, rgba(12, 28, 9, 0.48) 100%)",
            }}
          />

          <div className="relative z-10 flex max-w-xl flex-col items-center gap-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/40 bg-white/90 p-2 shadow-md backdrop-blur-md">
              <img
                src="/images/legit-emblem.png"
                alt="Logo Legit"
                className="h-full w-full object-contain"
              />
            </div>

            <h2 className="font-display text-[32px] font-semibold leading-[1.12] tracking-tight text-white text-balance drop-shadow-[0_2px_14px_rgba(10,24,8,0.45)] sm:text-[46px]">
              {isId ? (
                <>
                  Cari karir yang paling
                  <br />
                  cocok denganmu!
                </>
              ) : (
                <>
                  Find the legal career
                  <br />
                  that fits you best!
                </>
              )}
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/#profesi"
                className="inline-flex min-w-[168px] items-center justify-center rounded-full border border-white/80 bg-black/20 px-6 py-3 text-[13px] font-semibold text-white backdrop-blur-md transition-[transform,background-color] duration-120 hover:bg-white/20 active:scale-[0.97]"
              >
                {isId ? "Lihat 16 Pohon" : "Explore 16 Trees"}
              </Link>
              <Link
                href={ctaHref}
                className="inline-flex min-w-[168px] items-center justify-center gap-1.5 rounded-full bg-tunas-cream px-6 py-3 text-[13px] font-semibold text-light-primary shadow-[0_12px_28px_-8px_rgba(12,28,9,0.45)] transition-[transform,background-color] duration-120 hover:bg-white active:scale-[0.97]"
              >
                <span>
                  {currentUser
                    ? isId
                      ? "Buka Dashboard"
                      : "Open Dashboard"
                    : isId
                      ? "Mulai Gratis"
                      : "Start Free"}
                </span>
                <Icon name="arrow_forward" size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Awwwards Editorial Signature Frame (Elva / Third + Grove Inspired — Zero Info Clutter) */}
        <div
          ref={frameRef}
          className="relative flex min-h-[340px] w-full flex-col justify-between overflow-hidden rounded-[28px] border border-light-outline-variant/85 bg-white shadow-[0_14px_40px_-24px_rgba(30,27,22,0.14)] sm:min-h-[450px] lg:min-h-[500px]"
        >
          {/* Center Stage: Framed Botanical Specimen Portal + Oversized Knockout Kinetic Wordmark */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:py-16">
            {/* Centered Vertical Botanical Specimen Portal */}
            <button
              type="button"
              onClick={handleCycleSpecimen}
              aria-label={
                isId
                  ? "Ganti spesimen botani Legit"
                  : "Cycle Legit botanical specimen"
              }
              title={
                isId
                  ? "Klik untuk mengganti spesimen botani"
                  : "Click to cycle botanical specimen"
              }
              className="group relative z-10 h-[216px] w-[162px] cursor-pointer overflow-hidden rounded-[18px] border border-light-outline-variant/55 bg-[#1B3315] shadow-[0_26px_64px_-22px_rgba(24,48,18,0.34)] transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary sm:h-[292px] sm:w-[220px] lg:h-[328px] lg:w-[248px]"
            >
              {PORTAL_SPECIMENS.map((item, idx) => {
                const isActive = idx === specimenIndex;
                return (
                  <div
                    key={item.src}
                    className={`pointer-events-none absolute inset-0 transition-[opacity,transform] duration-500 ease-out ${
                      isActive
                        ? "scale-100 opacity-100 group-hover:scale-[1.04]"
                        : "scale-[1.03] opacity-0"
                    }`}
                  >
                    <img
                      src={item.src}
                      alt={isId ? item.altId : item.altEn}
                      style={{ objectPosition: item.objectPosition }}
                      className={`h-full w-full object-cover ${item.baseScale ?? "scale-100"}`}
                    />
                  </div>
                );
              })}

              {/* Subtle deep botanical veil so the passing off-white wordmark pops like a gallery knockout */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16, 36, 12, 0.22) 0%, rgba(16, 36, 12, 0.36) 52%, rgba(12, 28, 9, 0.44) 100%)",
                }}
              />
            </button>

            {/* Oversized Kinetic Wordmark Passing Across Both White Canvas & Botanical Portal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 overflow-hidden select-none"
            >
              <div
                className="legit-footer-marquee items-center"
                data-paused={marqueePaused ? "true" : "false"}
              >
                {[0, 1].map((track) => (
                  <div
                    key={track}
                    className="flex shrink-0 items-center whitespace-nowrap"
                  >
                    {marqueeUnits.map((_, i) => (
                      <span
                        key={`${track}-${i}`}
                        className="inline-flex items-center font-display text-[92px] font-normal leading-none tracking-[-0.03em] text-[#E6ECE1] sm:text-[148px] lg:text-[184px]"
                      >
                        <span>LEGIT</span>
                        <span className="mx-8 text-[0.58em] font-light text-[#DCE4D6] sm:mx-12 lg:mx-16">
                          +
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Ultra-Minimal Bottom Micro-Bar (Pure Editorial Balance — Zero Link Columns) */}
          <div className="relative z-30 flex flex-col items-center justify-between gap-2 px-6 pb-5 pt-2 text-[11px] text-light-on-surface-variant sm:flex-row sm:px-8 sm:pb-6">
            <span className="font-semibold tracking-[0.04em] text-light-on-surface">
              Legit © 2026
            </span>

            <span className="text-center text-[11px] text-light-on-surface-variant/80">
              {isId
                ? "Refleksi minat berbasis literatur · Bukan diagnosis klinis"
                : "Literature-based reflection · Not a clinical diagnosis"}
            </span>

            <button
              type="button"
              onClick={handleScrollTop}
              className="group inline-flex cursor-pointer items-center gap-1.5 font-medium text-light-on-surface transition-colors duration-120 hover:text-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>{isId ? "Kembali ke atas" : "Back to top"}</span>
              <span className="inline-flex transition-transform duration-150 group-hover:-translate-y-0.5">
                <Icon name="arrow_upward" size={13} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
