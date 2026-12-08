"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "@/context/AppContext";
import { CAREER_TREES } from "@/data/trees";
import { EASE_TREE, SPRING_WHEEL } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";
import { TreeVisual } from "@/components/ui/TreeVisual";

const ARC_STEP_DEG = 21;
const ARC_RADIUS_PX = 380;

const TRAILING_STOPWORDS = new Set([
  "dan",
  "di",
  "ke",
  "dari",
  "yang",
  "dengan",
  "untuk",
  "pada",
  "dalam",
  "serta",
  "atau",
  "and",
  "in",
  "on",
  "of",
  "to",
  "for",
  "with",
]);

function formatShortTrait(trait: string): string {
  const words = trait.trim().split(/\s+/).slice(0, 3);
  while (
    words.length > 1 &&
    TRAILING_STOPWORDS.has(words[words.length - 1].toLowerCase())
  ) {
    words.pop();
  }
  return words.join(" ");
}

export function CareerTreeWheelSection() {
  const { locale } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [detailOpen, setDetailOpen] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  const total = CAREER_TREES.length;
  const tree = CAREER_TREES[activeIndex];

  const stepWheel = (delta: number) => {
    if (delta === 0) return;
    setDirection(delta > 0 ? 1 : -1);
    setActiveIndex((prev) => (prev + delta + total) % total);
    setDetailOpen(false);
  };

  const getCircularOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    didDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) >= 44) {
      didDrag.current = true;
      stepWheel(dx < 0 ? 1 : -1);
      dragStartX.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  return (
    <section
      id="profesi"
      className="overflow-hidden border-b border-light-outline-variant bg-light-background pt-16 lg:pt-20"
    >
      {/* Header — Quiet sans instruction so the monumental tree specimen leads */}
      <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
        <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-light-primary uppercase">
          {locale === "id"
            ? "Peta 16 Pohon Karier Hukum"
            : "Map of 16 Legal Career Trees"}
        </span>
        <h2 className="mt-2 font-body text-[15px] font-normal leading-relaxed text-light-on-surface-variant sm:text-[17px]">
          {locale === "id"
            ? "Putar cakrawala di bawah untuk memilih pohonmu"
            : "Spin the horizon below to explore your career tree"}
        </h2>
      </div>

      {/* Middle Stage: Plan A — Botanical Specimen Gallery Hierarchy */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 py-10 lg:grid-cols-12 lg:px-6">
        {/* Left: Monumental Serif Tree Name + Crisp Sans Profession + Trait Chips */}
        <div className="flex flex-col items-center gap-2.5 text-center lg:col-span-4 lg:items-start lg:text-left">
          <h3 className="font-display text-[46px] font-medium leading-[0.98] tracking-[-0.025em] text-light-on-surface sm:text-[58px]">
            {tree.treeName[locale]}
          </h3>
          <p className="pt-0.5 font-body text-[13px] font-semibold tracking-[0.08em] text-light-primary uppercase sm:text-[14px]">
            {tree.profession[locale]}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2.5 lg:justify-start">
            {tree.strengths[locale].slice(0, 3).map((trait) => (
              <span
                key={trait}
                className="rounded-full bg-light-surface-container px-3 py-1 font-mono text-[11px] font-medium text-light-on-surface-variant"
              >
                {formatShortTrait(trait)}
              </span>
            ))}
          </div>
        </div>

        {/* Center: Transparent Botanical Cutout Tree + Reading Tunas (directional glide synced with wheel) */}
        <div className="flex items-center justify-center lg:col-span-4">
          <div className="relative flex items-center justify-center">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={tree.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 26, rotate: direction * 3, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -22, rotate: direction * -2.5, scale: 0.96 }}
                transition={{ duration: 0.28, ease: EASE_TREE }}
              >
                <TreeVisual
                  treeId={tree.id}
                  alt={tree.treeName[locale]}
                  variant="feathered"
                  sizeClass="h-56 w-56 sm:h-72 sm:w-72 lg:h-88 lg:w-88"
                />
              </motion.div>
            </AnimatePresence>
            <img
              src="/images/tunas-reading.png"
              alt="Maskot Tunas membaca buku hukum"
              className="pointer-events-none absolute bottom-1 right-1 h-16 w-16 object-contain mix-blend-multiply sm:h-20 sm:w-20 lg:h-24 lg:w-24"
            />
          </div>
        </div>

        {/* Right: Clean Airy Sans Summary + Expandable Detail Toggle */}
        <div className="flex flex-col items-center gap-4 text-center lg:col-span-4 lg:items-start lg:border-l lg:border-light-outline-variant/75 lg:pl-7 lg:text-left">
          <p className="max-w-sm font-body text-[16px] font-normal leading-[1.65] text-light-on-surface-variant sm:text-[17.5px]">
            {tree.oneLineRole[locale]}
          </p>

          <button
            type="button"
            aria-expanded={detailOpen}
            onClick={() => setDetailOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-1.5 text-[12px] font-medium text-light-on-surface-variant transition-[transform,background-color] duration-120 hover:bg-light-surface-container active:scale-[0.97]"
          >
            <span>
              {detailOpen
                ? locale === "id"
                  ? "Tutup detail profesi"
                  : "Hide profession details"
                : locale === "id"
                ? "Lihat detail profesi"
                : "View profession details"}
            </span>
            <span
              className={`inline-flex transition-transform duration-160 ${
                detailOpen ? "rotate-180" : "rotate-0"
              }`}
            >
              <Icon name="expand_more" size={16} />
            </span>
          </button>

          <div className="legit-accordion w-full" data-open={detailOpen ? "true" : "false"}>
            <div>
              <p className="pt-1 text-[14px] leading-relaxed text-light-on-surface-variant">
                {tree.meaning[locale]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Rotating Curved Horizon Wheel ("Cakrawala") */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mt-2 w-full cursor-grab select-none overflow-hidden pb-12 pt-10 active:cursor-grabbing"
      >
        {/* True Compact Semicircle Rising from Bottom Edge (equal width & height = true circle!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-2 h-[580px] w-[580px] -translate-x-1/2 rounded-full border-[14px] border-light-surface-container bg-light-surface-container-low sm:h-[760px] sm:w-[760px] sm:border-[18px]"
        />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 pt-3">
          {/* Prev / Counter / Next */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => stepWheel(-1)}
              aria-label="Previous career tree"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-light-outline-variant bg-white text-light-on-surface transition-[transform,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.95]"
            >
              <Icon name="chevron_left" size={18} />
            </button>
            <span className="min-w-[60px] text-center font-mono text-[13px] font-medium text-light-on-surface-variant tabular-nums">
              {activeIndex + 1} / {total}
            </span>
            <button
              type="button"
              onClick={() => stepWheel(1)}
              aria-label="Next career tree"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-light-outline-variant bg-white text-light-on-surface transition-[transform,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.95]"
            >
              <Icon name="chevron_right" size={18} />
            </button>
          </div>

          {/* True Orbital Rotating Cakrawala Arc strictly framed inside the Semicircle with edge fade */}
          <div
            role="listbox"
            aria-label="16 Pohon Karier Hukum"
            className="relative h-[96px] w-full max-w-[340px] overflow-hidden sm:max-w-[620px] [mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%)]"
          >
            {CAREER_TREES.map((item, idx) => {
              const offset = getCircularOffset(idx);
              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 3;
              const isCenter = offset === 0;

              // Polar arc coordinates matching the 380px semicircle radius
              const clampedOffset = Math.max(-3.6, Math.min(3.6, offset));
              const angleDeg = clampedOffset * ARC_STEP_DEG;
              const rad = (angleDeg * Math.PI) / 180;
              const arcX = Math.sin(rad) * ARC_RADIUS_PX;
              const arcY = (1 - Math.cos(rad)) * ARC_RADIUS_PX * 0.55;
              const targetOpacity = !isVisible
                ? 0
                : isCenter
                  ? 1
                  : absOffset === 1
                    ? 0.85
                    : absOffset === 2
                      ? 0.48
                      : 0.12;

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isCenter}
                  aria-hidden={!isVisible}
                  tabIndex={isVisible ? 0 : -1}
                  onClick={() => {
                    if (didDrag.current) return;
                    stepWheel(offset);
                  }}
                  initial={false}
                  animate={{
                    x: arcX,
                    y: arcY,
                    rotate: angleDeg * 0.65,
                    scale: isCenter ? 1.02 : absOffset === 1 ? 0.92 : 0.82,
                    opacity: targetOpacity,
                  }}
                  transition={SPRING_WHEEL}
                  style={{
                    left: "50%",
                    top: "8px",
                    marginLeft: "-80px",
                    width: "160px",
                    pointerEvents: absOffset <= 2 ? "auto" : "none",
                    zIndex: isCenter ? 20 : 10 - absOffset,
                  }}
                  className={`absolute inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full transition-colors duration-160 ${
                    isCenter
                      ? "bg-light-primary px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(38,82,26,0.45)]"
                      : "px-2.5 py-1.5 text-[12.5px] font-medium text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {isCenter ? <Icon name="park" size={15} /> : null}
                  <span>{item.treeName[locale]}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
