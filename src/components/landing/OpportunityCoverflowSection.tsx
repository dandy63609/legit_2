"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
const CARD_GAP = 24;
/** Enough cards to fill an ultra-wide screen without a visible seam. */
const MIN_LOOP_WIDTH = 3000;
/** With fewer listings than this a loop just repeats itself, so show a still row. */
const MIN_ITEMS_TO_LOOP = 3;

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
 * Endless left-to-right conveyor. Every card's position, scale and tilt comes
 * from its distance to the centre, written straight to the DOM each frame so
 * React never re-renders while it moves.
 */
function OpportunityConveyor({ items }: { items: OpportunityListing[] }) {
  const { locale } = useApp();
  const [paused, setPaused] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const position = useRef(0);
  const nudge = useRef(0);
  const hovering = useRef(false);
  const pausedRef = useRef(false);
  const drag = useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const copies = Math.ceil(MIN_LOOP_WIDTH / (items.length * (290 + CARD_GAP)));
  const cards = useMemo(
    () =>
      Array.from({ length: copies * items.length }, (_, i) => ({
        item: items[i % items.length],
        imageIndex: i % items.length,
        hidden: i >= items.length,
      })),
    [items, copies]
  );

  const layout = useCallback(() => {
    const step = (cardRefs.current[0]?.offsetWidth ?? 336) + CARD_GAP;
    const loop = step * cards.length;
    position.current = ((position.current % loop) + loop) % loop;

    cards.forEach((_, i) => {
      const el = cardRefs.current[i];
      if (!el) return;
      let x = (i * step + position.current) % loop;
      if (x > loop / 2) x -= loop;
      const t = x / step;
      const distance = Math.min(Math.abs(t), 2.5);
      const scale = 1 - distance * 0.07;
      const rotateY = Math.max(-22, Math.min(22, -t * 11));
      el.style.transform = `translate3d(${x.toFixed(2)}px,0,0) perspective(1100px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.zIndex = String(100 - Math.round(Math.abs(t) * 10));
      el.style.visibility = Math.abs(x) > loop / 2 - step ? "hidden" : "visible";
    });
    return step;
  }, [cards]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let speed = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const still =
        pausedRef.current || hovering.current || drag.current || reduced.matches;
      // Ease in and out of motion instead of stopping dead
      speed += ((still ? 0 : DRIFT_SPEED) - speed) * Math.min(1, dt * 5);
      const step = nudge.current * Math.min(1, dt * 7);
      nudge.current -= step;
      position.current += speed * dt + step;
      layout();
      frame = requestAnimationFrame(tick);
    };

    // Only run while on screen
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    layout();
    observer.observe(stage);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [layout]);

  const togglePaused = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  const move = (direction: 1 | -1) => {
    nudge.current += direction * ((cardRefs.current[0]?.offsetWidth ?? 336) + CARD_GAP);
  };

  /** Keyboard users: bring the focused card to the middle and hold it there. */
  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.target.matches(":focus-visible")) return;
    hovering.current = true;
    const index = cardRefs.current.findIndex((el) => el?.contains(e.target));
    if (index < 0) return;
    const step = layout();
    const loop = step * cards.length;
    let x = (index * step + position.current) % loop;
    if (x > loop / 2) x -= loop;
    nudge.current = -x;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current && drag.current.id === e.pointerId) {
      const dx = e.clientX - drag.current.x;
      if (!drag.current.moved && Math.abs(dx) < 6) return;
      if (!drag.current.moved) {
        drag.current.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      position.current += dx;
      drag.current.x = e.clientX;
      return;
    }
    // Cursor tilt on the card under the mouse
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inner = (e.target as Element).closest<HTMLElement>("[data-tilt]");
    if (!inner) return;
    const rect = inner.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    inner.style.transform = `perspective(900px) rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 12).toFixed(2)}deg)`;
  };

  const endDrag = () => {
    suppressClick.current = Boolean(drag.current?.moved);
    drag.current = null;
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        ref={stageRef}
        role="group"
        aria-label={locale === "id" ? "Peluang terkurasi" : "Curated opportunities"}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
        onFocus={handleFocus}
        onBlur={() => {
          hovering.current = false;
        }}
        onPointerDown={(e) => {
          suppressClick.current = false;
          if (e.button === 0) drag.current = { x: e.clientX, id: e.pointerId, moved: false };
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
        className="relative left-1/2 h-[480px] w-screen -translate-x-1/2 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        {cards.map(({ item, imageIndex, hidden }, i) => (
          <div
            key={`${item.id}-${i}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className="absolute left-1/2 top-6 -ml-[145px] w-[290px] sm:-ml-[168px] sm:w-[336px]"
          >
            <div
              data-tilt
              onPointerLeave={(e) => {
                e.currentTarget.style.transform = "";
              }}
              className="transition-transform duration-200 ease-out"
            >
              <OpportunityCard item={item} imageIndex={imageIndex} hidden={hidden} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => move(1)}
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
          onClick={() => move(-1)}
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
              ? "Kartu bergerak sendiri. Arahkan kursor untuk berhenti, atau geser untuk menjelajahi pilihan Tunas."
              : "The cards move on their own. Hover to pause, or swipe to explore Tunas's picks."}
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
              src="/images/tunas-reading.png"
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
