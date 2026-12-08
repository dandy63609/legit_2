"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useApp } from "@/context/AppContext";
import { SPRING_WHEEL } from "@/lib/motion";
import { getOpportunityImage } from "@/lib/treeImages";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { OpportunityCategory } from "@/types/legit";

const CATEGORY_META: Record<
  OpportunityCategory,
  { icon: IconName; label: { id: string; en: string } }
> = {
  competition: { icon: "gavel", label: { id: "Lomba", en: "Competition" } },
  certification: {
    icon: "workspace_premium",
    label: { id: "Sertifikasi", en: "Certification" },
  },
  event: { icon: "event", label: { id: "Event", en: "Event" } },
};

export function OpportunityCoverflowSection() {
  const { locale, opportunities, currentUser } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsCompactViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const previewItems = useMemo(
    () => opportunities.filter((o) => !o.isArchived).slice(0, 6),
    [opportunities]
  );

  const safeIdx = previewItems.length > 0 ? activeIdx % previewItems.length : 0;

  const stepCarousel = (delta: number) => {
    if (!previewItems.length) return;
    setActiveIdx(
      (prev) => (prev + delta + previewItems.length) % previewItems.length
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    didDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) >= 42) {
      didDrag.current = true;
      stepCarousel(dx < 0 ? 1 : -1);
      dragStartX.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const targetHref = currentUser
    ? "/dashboard?tab=peluang"
    : "/auth?next=/dashboard?tab=peluang&mode=register";

  const stepSpacingX = isCompactViewport ? 228 : 320;

  return (
    <section
      id="peluang"
      className="overflow-x-clip bg-light-background py-16 lg:py-20"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6">
        {/* Preview-Only Header (Filter pills removed per user request) */}
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <span className="font-mono text-[11px] font-medium tracking-widest text-light-primary uppercase">
            {locale === "id"
              ? "Pratinjau Peluang Terkurasi"
              : "Curated Opportunities Preview"}
          </span>
          <h2 className="font-display text-[30px] font-bold leading-tight text-light-on-surface sm:text-[40px]">
            {locale === "id"
              ? "Temukan lomba & sertifikasi sesuai pohon kariermu!"
              : "Preview competitions & certifications tailored to your tree!"}
          </h2>
          <p className="text-[14px] text-light-on-surface-variant sm:text-[15px]">
            {locale === "id"
              ? "Geser kartu untuk melihat pratinjau. Buat akun gratis untuk membuka detail lengkap dan tautan pendaftaran resmi."
              : "Swipe or tap side cards to preview. Create a free account to unlock full details and official registration links."}
          </p>
        </div>

        {/* Coverflow Preview Stage (Desktop & Mobile swipe/slide with peeking side cards) */}
        <div className="flex flex-col items-center gap-3">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative flex h-[470px] w-full cursor-grab touch-pan-y select-none items-center justify-center overflow-x-clip overflow-y-visible py-8 active:cursor-grabbing"
          >
            {/* Soft horizontal edge fades on both mobile & desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-35 w-10 bg-gradient-to-r from-light-background via-light-background/70 to-transparent sm:w-24"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-35 w-10 bg-gradient-to-l from-light-background via-light-background/70 to-transparent sm:w-24"
            />

            {previewItems.map((item, idx) => {
              let offset = idx - safeIdx;
              if (previewItems.length > 2) {
                if (offset > previewItems.length / 2) offset -= previewItems.length;
                if (offset < -previewItems.length / 2) offset += previewItems.length;
              }
              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 2;
              if (!isVisible) return null;

              const isCenter = offset === 0;
              const scale = isCenter ? 1 : absOffset === 1 ? 0.85 : 0.74;
              const targetOpacity = isCenter ? 1 : absOffset === 1 ? 0.42 : 0.16;
              const zIndex = 30 - absOffset * 10;
              const meta = CATEGORY_META[item.category];
              const imgSrc = getOpportunityImage(item.category, idx);

              return (
                <motion.article
                  key={item.id}
                  onClick={() => {
                    if (didDrag.current) return;
                    if (!isCenter) setActiveIdx(idx);
                  }}
                  animate={{
                    x: offset * stepSpacingX,
                    scale,
                    opacity: targetOpacity,
                  }}
                  transition={SPRING_WHEEL}
                  style={{ zIndex }}
                  className={`absolute flex w-[258px] flex-col overflow-hidden rounded-[24px] border bg-light-surface transition-[border-color] duration-200 sm:w-[348px] ${
                    isCenter
                      ? "cursor-default border-light-primary/45 ring-2 ring-light-primary/15 shadow-[0_18px_38px_-22px_rgba(30,27,22,0.22),0_4px_14px_-4px_rgba(38,82,26,0.10)]"
                      : "cursor-pointer border-light-outline-variant/80 shadow-none"
                  }`}
                >
                  <div className="relative h-40 w-full overflow-hidden bg-tunas-cream sm:h-48">
                    <img
                      src={imgSrc}
                      alt={item.title[locale]}
                      className={`h-full w-full object-cover object-center ${
                        isCenter ? "" : "grayscale-[35%]"
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/75 to-transparent"
                    />
                    <div className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm ${
                          isCenter ? "bg-light-primary/95" : "bg-[#1E1B16]/75"
                        }`}
                      >
                        <Icon name={meta.icon} size={12} />
                        {meta.label[locale]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#1E1B16]/80 px-2.5 py-1 font-mono text-[11px] text-white tabular-nums backdrop-blur-sm">
                        <Icon name="calendar" size={12} />
                        {item.deadline}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <h3 className="line-clamp-2 font-display text-[19px] font-bold leading-snug text-light-on-surface sm:text-[21px]">
                        {item.title[locale]}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-light-on-surface-variant sm:text-[13px]">
                        {item.summary[locale]}
                      </p>
                    </div>
                    <div
                      className={`mt-4 flex items-center justify-between gap-2 pt-2 ${
                        isCenter ? "" : "pointer-events-none"
                      }`}
                    >
                      <Link
                        href={targetHref}
                        tabIndex={isCenter ? 0 : -1}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-4 py-1.5 text-[12px] font-semibold text-white transition-[transform,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
                      >
                        <span>
                          {currentUser
                            ? locale === "id"
                              ? "Buka di Dashboard"
                              : "Open in Dashboard"
                            : locale === "id"
                              ? "Daftar untuk Lihat Detail"
                              : "Sign Up for Details"}
                        </span>
                        <Icon name="arrow_forward" size={12} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => stepCarousel(-1)}
              aria-label="Previous opportunity"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-light-outline-variant bg-white text-light-on-surface transition-[transform,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.95]"
            >
              <Icon name="chevron_left" size={18} />
            </button>
            <span className="min-w-[56px] text-center font-mono text-[13px] text-light-on-surface-variant tabular-nums">
              {previewItems.length ? safeIdx + 1 : 0} / {previewItems.length}
            </span>
            <button
              type="button"
              onClick={() => stepCarousel(1)}
              aria-label="Next opportunity"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-light-outline-variant bg-white text-light-on-surface transition-[transform,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.95]"
            >
              <Icon name="chevron_right" size={18} />
            </button>
          </div>
        </div>

        {/* Tunas Preview-to-Account CTA & RULE-5 Transparency Callout Banner */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-light-outline-variant bg-tunas-cream/70 p-5 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/tunas-reading.png"
              alt="Tunas membaca panduan"
              className="h-14 w-14 shrink-0 object-contain mix-blend-multiply"
            />
            <div>
              <p className="text-[14px] font-semibold text-light-on-surface">
                {locale === "id"
                  ? "Ingin melihat daftar lengkap & kecocokan dengan pohon kariermu?"
                  : "Want full details & match scores for your Career Tree?"}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-light-on-surface-variant">
                {locale === "id"
                  ? "Buat akun gratis untuk mengakses kurasi lomba, sertifikasi, dan seminar hukum secara penuh. Profil 16 profesi di Legit adalah alat refleksi minat berbasis literatur, bukan diagnosis psikologis klinis."
                  : "Sign up free to unlock full curated legal competitions, certifications, and seminars. Legit's 16 career profiles are a literature-based reflection tool, not a clinical diagnosis."}
              </p>
            </div>
          </div>
          <Link
            href={targetHref}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-light-primary px-5 py-2.5 text-[12px] font-semibold text-white transition-[transform,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
          >
            <span>
              {currentUser
                ? locale === "id"
                  ? "Buka Semua Peluang"
                  : "Open All Opportunities"
                : locale === "id"
                  ? "Daftar Gratis Sekarang"
                  : "Create Free Account"}
            </span>
            <Icon name="arrow_forward" size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
