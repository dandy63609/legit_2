"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "@/context/AppContext";
import { LANDING_TREES } from "@/data/landing";
import { CAREER_TREES } from "@/data/trees";
import { EASE_TREE } from "@/lib/motion";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";

// Matches the 1180px horizon circle in the design
const ARC_STEP_DEG = 14.5;
const ARC_RADIUS_PX = 590;

const treeImage = (id: string) => `/images/tree_${id}-wheel.webp`;

/** "Mangrove Tree (Bakau)" is too long for the wheel; the heading above shows it in full. */
const shortName = (name: string) => name.replace(/\s*\(.*\)$/, "");

/** Design copy joined with the canonical tree profile (names, English labels). */
const WHEEL_TREES = LANDING_TREES.map((copy) => ({
  copy,
  tree: CAREER_TREES.find((t) => t.id === copy.id) ?? CAREER_TREES[0],
}));

export function CareerTreeWheelSection() {
  const { locale } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [detailOpen, setDetailOpen] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const [nearby, setNearby] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  const total = WHEEL_TREES.length;
  const { copy, tree } = WHEEL_TREES[activeIndex];

  // Fetch the neighbouring trees before they're needed, so a spin never shows a blank tree
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearby(true);
        observer.disconnect();
      },
      { rootMargin: "400px" }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearby) return;
    for (const delta of [1, -1, 2, -2]) {
      new Image().src = treeImage(WHEEL_TREES[(activeIndex + delta + total) % total].tree.id);
    }
  }, [nearby, activeIndex, total]);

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
      if (!didDrag.current) {
        didDrag.current = true;
        // Keep following the finger or mouse even when it leaves the wheel
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      stepWheel(dx < 0 ? 1 : -1);
      dragStartX.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  return (
    <section
      ref={sectionRef}
      id="profesi"
      className="scroll-mt-16 overflow-hidden bg-light-background pt-16 lg:pt-20"
    >
      <Reveal className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-6 pb-4 text-center">
        <span className="font-mono text-label-lg tracking-wider text-light-primary uppercase">
          {locale === "id" ? "Peta 16 Pohon Karier Hukum" : "16 Legal Career Trees"}
        </span>
        <h2 className="font-headline text-display-md-mobile text-light-on-surface text-balance lg:text-display-md">
          {locale === "id"
            ? "Putar cakrawala di bawah untuk memilih pohonmu"
            : "Spin the horizon wheel below to choose your tree"}
        </h2>
      </Reveal>

      <Reveal from="scale" className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-6 py-10 lg:grid-cols-12">
        {/* Left: tree identity */}
        <div className="flex flex-col gap-3 text-center lg:col-span-4 lg:text-left">
          <h3 className="font-display text-display-lg-mobile text-light-on-surface lg:text-display-lg">
            {tree.treeName[locale]}
          </h3>
          <p className="text-title-lg text-light-primary">
            {locale === "id" ? copy.role : tree.profession.en}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 lg:justify-start">
            {copy.traits[locale].map((trait) => (
              <span
                key={trait}
                className="rounded-full bg-light-surface-container px-3 py-1 font-mono text-label-sm text-light-on-surface"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>

        {/* Center: unframed tree + reading Tunas */}
        <div className="flex items-center justify-center lg:col-span-4">
          <div className="relative h-80 w-80 lg:h-96 lg:w-96">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.img
                key={tree.id}
                src={treeImage(tree.id)}
                alt={
                  locale === "id"
                    ? `Ilustrasi ${tree.treeName.id} (${copy.role})`
                    : `${tree.treeName.en} illustration (${tree.profession.en})`
                }
                loading="lazy"
                initial={{
                  opacity: 0,
                  transform: `translateX(${direction * 26}px) scale(0.95)`,
                }}
                animate={{ opacity: 1, transform: "translateX(0px) scale(1)" }}
                exit={{
                  opacity: 0,
                  transform: `translateX(${direction * -22}px) scale(0.96)`,
                  transition: { duration: 0.12 },
                }}
                transition={{ duration: 0.28, ease: EASE_TREE }}
                className="tree-radial-mask h-full w-full object-contain mix-blend-multiply"
              />
            </AnimatePresence>
            <img
              src="/images/tunas-reading-small.webp"
              alt=""
              loading="lazy"
              className="pointer-events-none absolute bottom-2 right-2 h-20 w-20 object-contain mix-blend-multiply lg:h-24 lg:w-24"
            />
          </div>
        </div>

        {/* Right: summary + expandable detail */}
        <div className="flex flex-col items-center gap-3.5 text-center lg:col-span-4 lg:items-start lg:text-left">
          <p className="font-headline text-headline-md text-light-on-surface text-pretty">
            {copy.summary[locale]}
          </p>
          <button
            type="button"
            aria-expanded={detailOpen}
            aria-controls="tree-detail-panel"
            onClick={() => setDetailOpen((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-1.5 text-label-sm text-light-primary transition-colors duration-120 hover:bg-light-surface-container"
          >
            {detailOpen
              ? locale === "id"
                ? "Tutup detail"
                : "Hide details"
              : locale === "id"
                ? "Lihat detail profesi"
                : "View profession details"}
            <Icon
              name="expand_more"
              size={14}
              className={`transition-transform duration-160 ${detailOpen ? "rotate-180" : ""}`}
            />
          </button>
          <div
            id="tree-detail-panel"
            className="legit-accordion w-full"
            data-open={detailOpen ? "true" : "false"}
          >
            <div>
              <p className="pt-1 text-body-md leading-relaxed text-light-on-surface-variant text-pretty">
                {copy.detail[locale]}
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Bottom Rotating Curved Horizon Wheel ("Cakrawala") */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mt-2 w-full cursor-grab touch-pan-y select-none overflow-hidden pb-12 pt-10 active:cursor-grabbing"
      >
        {/* True Compact Semicircle Rising from Bottom Edge (equal width & height = true circle!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-2 h-[780px] w-[780px] -translate-x-1/2 rounded-full border-[16px] border-light-surface-container bg-light-surface-container-low sm:h-[1180px] sm:w-[1180px] sm:border-[24px]"
        />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 pt-3">
          {/* Prev / Counter / Next */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => stepWheel(-1)}
              aria-label="Previous career tree"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface shadow-sm text-light-on-surface transition-[transform,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.95]"
            >
              <Icon name="chevron_left" size={18} />
            </button>
            <span className="min-w-[60px] text-center font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {activeIndex + 1} / {total}
            </span>
            <button
              type="button"
              onClick={() => stepWheel(1)}
              aria-label="Next career tree"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface shadow-sm text-light-on-surface transition-[transform,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.95]"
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
            {WHEEL_TREES.map(({ tree: item }, idx) => {
              const offset = getCircularOffset(idx);
              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 3;
              const isCenter = offset === 0;

              // Polar arc coordinates matching the 380px semicircle radius
              const clampedOffset = Math.max(-3.6, Math.min(3.6, offset));
              const angleDeg = clampedOffset * ARC_STEP_DEG;
              const rad = (angleDeg * Math.PI) / 180;
              // Neighbours keep a little distance from the wider active label
              const arcX = Math.sin(rad) * ARC_RADIUS_PX + Math.sign(offset) * 10;
              const arcY = (1 - Math.cos(rad)) * ARC_RADIUS_PX * 0.45;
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
                <button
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
                  style={{
                    transform: `translate(-50%, 0) translate(${arcX.toFixed(2)}px, ${arcY.toFixed(2)}px) rotate(${(angleDeg * 0.4).toFixed(2)}deg) scale(${isCenter ? 1.02 : absOffset === 1 ? 0.92 : 0.82})`,
                    opacity: targetOpacity,
                    left: "50%",
                    top: "8px",
                    pointerEvents: absOffset <= 2 ? "auto" : "none",
                    zIndex: isCenter ? 20 : 10 - absOffset,
                  }}
                  className={`absolute inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isCenter
                      ? "bg-light-primary px-4 py-2 text-title-md text-light-on-primary shadow-md"
                      : "px-2.5 py-1.5 text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {isCenter ? <Icon name="park" size={15} /> : null}
                  <span>{shortName(item.treeName[locale])}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
