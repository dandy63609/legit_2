"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { getOpportunityImage } from "@/lib/treeImages";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { OpportunityCategory, OpportunityListing, TrackId } from "@/types/legit";

const CATEGORY_META: Record<
  OpportunityCategory,
  { icon: IconName; label: { id: string; en: string } }
> = {
  competition: { icon: "gavel", label: { id: "Kompetisi", en: "Competition" } },
  certification: {
    icon: "workspace_premium",
    label: { id: "Sertifikasi", en: "Certification" },
  },
  event: { icon: "event", label: { id: "Event", en: "Event" } },
};

const TRACK_TAG: Record<TrackId, { id: string; en: string }> = {
  advokat: { id: "Litigasi", en: "Litigation" },
  corporate: { id: "Korporasi", en: "Corporate" },
  notaris: { id: "Regulasi", en: "Regulation" },
  jaksa_hakim: { id: "Peradilan", en: "Judiciary" },
  akademisi: { id: "Akademik", en: "Academic" },
};

const FILTERS: { id: OpportunityCategory | "all"; label: { id: string; en: string } }[] = [
  { id: "all", label: { id: "Semua", en: "All" } },
  { id: "competition", label: { id: "Lomba", en: "Competitions" } },
  { id: "certification", label: { id: "Sertifikasi", en: "Certifications" } },
  { id: "event", label: { id: "Event", en: "Events" } },
];

function formatDeadline(iso: string, locale: "id" | "en") {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** Instagram handles open the profile; anything else opens the registration page. */
function getSourceUrl(item: OpportunityListing) {
  return item.sourceType === "instagram" && item.sourceHandle.startsWith("@")
    ? `https://instagram.com/${item.sourceHandle.slice(1)}`
    : item.registrationUrl;
}

const DAFTAR_CLASS =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full bg-light-primary px-4 py-2 text-label-lg text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container";

const ARROW_CLASS =
  "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface shadow-sm transition-colors duration-120 hover:border-light-primary";

/** Cards drift left to right at this speed (px per second). */
const DRIFT_SPEED = 48;
/** How quickly a swipe, a pause or a restart settles (higher is snappier). */
const SETTLE_RATE = 4;
const MAX_SWIPE_SPEED = 2400;
/** With fewer listings than this a loop just repeats itself, so show a still row. */
const MIN_ITEMS_TO_LOOP = 3;

/** Card width, and enough cards that the loop's seam stays off screen. */
const PHONE_ROW = { cardWidth: 290, minCards: 4 };
const WIDE_ROW = { cardWidth: 336, minCards: 10 };
const WIDE_QUERY = "(min-width: 640px)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const useRowSize = () =>
  useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false
  )
    ? WIDE_ROW
    : PHONE_ROW;

/** How much a card shrinks over its first and its second place away from the middle. */
const SHRINK = [0.09, 0.11];
/** Distance between the middle card and its neighbour, in card widths: they just touch. */
const PITCH = 1 - SHRINK[0] / 2;

/**
 * Look of a card `place` places from the middle (negative is left). Cards shrink
 * and turn away as they leave the middle, and close up so they stay side by side.
 */
function cardTransform(place: number, cardWidth: number) {
  const distance = Math.abs(place);
  let scale = 1;
  let x = distance; // in card widths: the running total (integral) of `scale`
  SHRINK.forEach((amount, i) => {
    const d = Math.max(0, Math.min(distance - i, 1));
    scale -= (amount * (1 - Math.cos(Math.PI * d))) / 2;
    x -= amount * (d / 2 - Math.sin(Math.PI * d) / (2 * Math.PI) + Math.max(0, distance - i - 1));
  });
  const rotateY = Math.max(-18, Math.min(18, place * -10));
  return `translate3d(${(Math.sign(place) * x * cardWidth).toFixed(2)}px,0,0) perspective(1100px) rotateY(${rotateY.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
}

/** One full trip from the left end of the loop to the right end; the browser fills in between. */
function cardKeyframes(count: number, cardWidth: number): Keyframe[] {
  const half = count / 2;
  const places = Array.from({ length: 33 }, (_, i) => i / 8 - 2).filter((p) => Math.abs(p) < half);
  return [-half, ...places, half].map((place) => ({
    offset: (place + half) / count,
    transform: cardTransform(place, cardWidth),
  }));
}

function OpportunityCard({
  item,
  imageIndex,
  hidden = false,
}: {
  item: OpportunityListing;
  imageIndex: number;
  /** Visual copy used to close the loop: skipped by keyboard and screen readers. */
  hidden?: boolean;
}) {
  const { locale, currentUser } = useApp();
  const meta = CATEGORY_META[item.category];
  const tabIndex = hidden ? -1 : 0;
  const signUpHref = `/auth?mode=register&next=${encodeURIComponent("/dashboard?tab=peluang")}`;

  return (
    <article
      aria-hidden={hidden}
      className="flex h-[430px] flex-col overflow-hidden rounded-3xl border border-light-outline-variant bg-light-surface shadow-lg"
    >
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-tunas-cream">
        <img
          src={getOpportunityImage(item.category, imageIndex)}
          alt=""
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-light-surface via-light-surface/75 to-transparent"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5 text-label-sm text-light-surface">
          <span className="inline-flex items-center gap-1 rounded-full border border-light-surface/20 bg-light-on-surface/85 px-2.5 py-1">
            <Icon name={meta.icon} size={12} />
            {meta.label[locale]}
            {item.tracks[0] ? ` · ${TRACK_TAG[item.tracks[0]][locale]}` : ""}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-light-surface/20 bg-light-on-surface/85 px-2.5 py-1 tabular-nums">
            <Icon name="calendar" size={12} />
            {formatDeadline(item.deadline, locale)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 px-5 pb-5 pt-1">
        <div className="flex flex-col gap-1.5">
          <h3 className="line-clamp-2 font-headline text-[22px] font-semibold leading-[1.2] text-light-on-surface">
            {item.title[locale]}
          </h3>
          <p className="line-clamp-4 text-body-md text-light-on-surface-variant">
            {item.summary[locale]}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {currentUser ? (
            <a
              href={item.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              tabIndex={tabIndex}
              className={DAFTAR_CLASS}
            >
              {locale === "id" ? "Daftar" : "Register"}
            </a>
          ) : (
            <Link href={signUpHref} draggable={false} tabIndex={tabIndex} className={DAFTAR_CLASS}>
              {locale === "id" ? "Daftar" : "Register"}
            </Link>
          )}
          <a
            href={getSourceUrl(item)}
            target="_blank"
            rel="noopener noreferrer"
            draggable={false}
            tabIndex={tabIndex}
            className="min-w-0 truncate rounded-full border border-light-outline-variant bg-light-surface px-4 py-2 text-label-lg text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low"
          >
            {item.sourceHandle}
          </a>
        </div>
      </div>
    </article>
  );
}

/**
 * Endless left-to-right conveyor. While it drifts, the browser's compositor
 * moves the cards and no JavaScript runs, so page scrolling can't make it
 * stutter. JavaScript only steps in to follow a finger or to ease between speeds.
 */
function OpportunityConveyor({ items }: { items: OpportunityListing[] }) {
  const { locale } = useApp();
  const [paused, setPaused] = useState(false);
  const { cardWidth, minCards } = useRowSize();

  const count = Math.ceil(minCards / items.length) * items.length;
  const step = cardWidth * PITCH;
  const loop = count * step;

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animations = useRef<Animation[]>([]);
  const frame = useRef(0);
  const velocity = useRef(0);
  const visible = useRef(false);
  const focused = useRef(false);
  const pausedRef = useRef(false);
  const drag = useRef<{ id: number; x: number; time: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  /** Moves the whole row by `dx` px. */
  const shift = (dx: number) => {
    for (const animation of animations.current) {
      const duration = Number(animation.effect?.getTiming().duration);
      const time = Number(animation.currentTime) + (dx / DRIFT_SPEED) * 1000;
      animation.currentTime = ((time % duration) + duration) % duration;
    }
  };

  const hold = () => {
    cancelAnimationFrame(frame.current);
    animations.current.forEach((animation) => animation.pause());
  };

  /** Eases from the current speed to drifting or standing still, then hands over to the browser. */
  const settle = () => {
    hold();
    if (!visible.current) return;
    const still =
      pausedRef.current ||
      focused.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = still ? 0 : DRIFT_SPEED;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      const kept = Math.exp(-dt * SETTLE_RATE);
      const extra = velocity.current - target;
      shift(target * dt + (extra * (1 - kept)) / SETTLE_RATE);
      velocity.current = target + extra * kept;
      if (Math.abs(velocity.current - target) > 2) {
        frame.current = requestAnimationFrame(tick);
        return;
      }
      velocity.current = target;
      if (target) animations.current.forEach((animation) => animation.play());
    };
    frame.current = requestAnimationFrame(tick);
  };

  /** Glides `dx` px on top of whatever the row is doing. */
  const glide = (dx: number) => {
    velocity.current += dx * SETTLE_RATE;
    settle();
  };

  const settleRef = useRef(settle);
  useEffect(() => {
    settleRef.current = settle;
  });

  useEffect(() => {
    const cards = cardRefs.current.slice(0, count).filter((el) => el !== null);
    const duration = (loop / DRIFT_SPEED) * 1000;
    const keyframes = cardKeyframes(count, cardWidth);
    animations.current = cards.map((el, i) => {
      const animation = el.animate(keyframes, { duration, iterations: Infinity });
      animation.pause();
      animation.currentTime = (((i * step + loop / 2) % loop) / DRIFT_SPEED) * 1000;
      return animation;
    });
    velocity.current = 0;

    // Only run while on screen
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      settleRef.current();
    });
    if (cards[0]?.parentElement) observer.observe(cards[0].parentElement);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
    };
  }, [count, cardWidth, step, loop]);

  const togglePaused = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    settle();
  };

  /** Keyboard users: bring the focused card to the middle and hold it there. */
  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.target.matches(":focus-visible")) return;
    const index = cardRefs.current.findIndex((el) => el?.contains(e.target));
    const animation = animations.current[index];
    if (!animation) return;
    const progress = animation.effect?.getComputedTiming().progress ?? 0.5;
    focused.current = true;
    velocity.current = 0;
    glide((0.5 - progress) * loop);
  };

  const handleBlur = () => {
    if (!focused.current) return;
    focused.current = false;
    settle();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      // Only a sideways swipe takes over, so scrolling the page past the row never stops it
      d.moved = true;
      velocity.current = 0;
      hold();
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const seconds = Math.max(e.timeStamp - d.time, 1) / 1000;
    const speed = Math.max(-MAX_SWIPE_SPEED, Math.min(MAX_SWIPE_SPEED, dx / seconds));
    velocity.current = velocity.current * 0.4 + speed * 0.6;
    shift(dx);
    d.x = e.clientX;
    d.time = e.timeStamp;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    suppressClick.current = Boolean(d?.moved);
    if (!d?.moved) return;
    // Finger rested before lifting: let go gently instead of flinging
    if (e.timeStamp - d.time > 80) velocity.current = 0;
    settle();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        role="group"
        aria-label={locale === "id" ? "Peluang terkurasi" : "Curated opportunities"}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onPointerDown={(e) => {
          suppressClick.current = false;
          if (e.button !== 0) return;
          drag.current = { id: e.pointerId, x: e.clientX, time: e.timeStamp, moved: false };
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        className="relative h-[480px] w-screen cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        {Array.from({ length: count }, (_, i) => {
          const item = items[i % items.length];
          return (
            <div
              key={`${item.id}-${i}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              style={{ transform: cardTransform(i > count / 2 ? i - count : i, cardWidth) }}
              className="absolute left-1/2 top-6 -ml-[145px] w-[290px] sm:-ml-[168px] sm:w-[336px]"
            >
              <OpportunityCard item={item} imageIndex={i % items.length} hidden={i >= items.length} />
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => glide(step)}
          aria-label={locale === "id" ? "Peluang sebelumnya" : "Previous opportunity"}
          className={ARROW_CLASS}
        >
          <Icon name="chevron_left" size={16} />
        </button>
        <button
          type="button"
          onClick={togglePaused}
          aria-label={
            paused
              ? locale === "id"
                ? "Jalankan animasi"
                : "Play animation"
              : locale === "id"
                ? "Jeda animasi"
                : "Pause animation"
          }
          className={ARROW_CLASS}
        >
          <Icon name={paused ? "play" : "pause"} size={16} />
        </button>
        <button
          type="button"
          onClick={() => glide(-step)}
          aria-label={locale === "id" ? "Peluang berikutnya" : "Next opportunity"}
          className={ARROW_CLASS}
        >
          <Icon name="chevron_right" size={16} />
        </button>
      </div>
    </div>
  );
}

export function OpportunityCoverflowSection() {
  const { locale, opportunities, todayDate } = useApp();
  const [filter, setFilter] = useState<OpportunityCategory | "all">("all");

  const previewItems = useMemo(
    () =>
      opportunities
        .filter((o) => !o.isArchived)
        // RULE-4: never advertise a listing whose deadline has passed
        .filter((o) => !todayDate || o.deadline >= todayDate)
        .filter((o) => filter === "all" || o.category === filter)
        .slice(0, 8),
    [opportunities, todayDate, filter]
  );

  return (
    <section
      id="peluang"
      className="scroll-mt-16 overflow-x-clip bg-light-background py-16 lg:py-20"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <span className="font-mono text-label-lg tracking-wider text-light-primary uppercase">
            {locale === "id" ? "Dari Refleksi ke Aksi Nyata" : "From Reflection to Action"}
          </span>
          <h2 className="font-display text-display-md-mobile text-light-on-surface text-balance lg:text-display-md">
            {locale === "id"
              ? "Temukan lomba yang terkurasi khusus denganmu!"
              : "Find opportunities curated just for you!"}
          </h2>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {locale === "id"
              ? "Kartu bergerak sendiri. Geser untuk menjelajahi pilihan Tunas, atau jeda lewat tombol di bawah."
              : "The cards move on their own. Swipe to explore Tunas's picks, or pause them with the button below."}
          </p>
          <div
            role="group"
            aria-label={locale === "id" ? "Filter jenis peluang" : "Filter opportunities"}
            className="flex flex-wrap items-center justify-center gap-2 pt-2"
          >
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => {
                  setFilter(f.id);
                }}
                className={`cursor-pointer rounded-full border px-4 py-2 text-label-lg transition-colors duration-120 ${
                  filter === f.id
                    ? "border-light-primary bg-light-primary text-light-on-primary"
                    : "border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
                }`}
              >
                {f.label[locale]}
              </button>
            ))}
          </div>
        </div>

        {previewItems.length >= MIN_ITEMS_TO_LOOP ? (
          <OpportunityConveyor key={filter} items={previewItems} />
        ) : previewItems.length > 0 ? (
          <div className="flex min-h-[480px] flex-wrap items-start justify-center gap-6 pt-6">
            {previewItems.map((item, i) => (
              <div key={item.id} className="w-[290px] sm:w-[336px]">
                <OpportunityCard item={item} imageIndex={i} />
              </div>
            ))}
          </div>
        ) : (
          <p className="py-24 text-center text-body-md text-light-on-surface-variant">
            {locale === "id"
              ? "Belum ada peluang aktif di kategori ini."
              : "No active opportunities in this category yet."}
          </p>
        )}

        <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-light-outline-variant bg-tunas-cream p-5 md:flex-row">
          <div className="flex items-center gap-4">
            <img
              src="/images/tunas-reading-small.webp"
              alt=""
              loading="lazy"
              className="h-16 w-16 shrink-0 object-contain mix-blend-multiply"
            />
            <div className="flex flex-col gap-1">
              <p className="text-title-md text-light-on-surface">
                {locale === "id"
                  ? "Dikurasi langsung oleh Tunas sesuai pohon kariermu"
                  : "Curated by Tunas to match your career tree"}
              </p>
              <p className="text-body-sm text-light-on-surface-variant text-pretty">
                {locale === "id"
                  ? "Profil 16 profesi di Legit disusun dari literatur karier hukum sebagai alat refleksi minat mahasiswa, bukan diagnosis psikologis klinis atau sertifikasi profesi resmi."
                  : "Legit's 16 profession profiles are based on legal career literature as a reflection tool for students, not a clinical diagnosis or official professional certification."}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 text-label-sm text-light-on-surface-variant">
            {locale === "id" ? "Gratis dijelajahi" : "Free to explore"}
          </span>
        </div>
      </div>
    </section>
  );
}
