"use client";

import React, { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { PARENT_CLUSTER_LABELS, PARENT_CLUSTER_ORDER } from "@/data/trees";
import type {
  OpportunityCategory,
  OpportunityListing,
  TrackId,
} from "@/types/legit";

const CARD_THUMBNAILS = [
  "/images/01-mobile-story-tree.jpg",
  "/images/02-career-tree-dossier.jpg",
  "/images/03-curated-opportunities.jpg",
  "/images/04-maba-fresh-start.jpg",
  "/images/05-career-shifter-bridge.jpg",
  "/images/06-free-honest-reflection.jpg",
];

function getThumbnail(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % CARD_THUMBNAILS.length;
  }
  return CARD_THUMBNAILS[Math.abs(hash) % CARD_THUMBNAILS.length];
}

function getCategoryLabel(cat: OpportunityCategory, locale: "id" | "en") {
  if (locale === "en") {
    return cat === "competition"
      ? "Competition"
      : cat === "certification"
        ? "Certification"
        : "Event";
  }
  return cat === "competition"
    ? "Lomba"
    : cat === "certification"
      ? "Sertifikasi"
      : "Event";
}

interface OpportunitiesDirectoryProps {
  initialCluster?: TrackId | "all";
}

export function OpportunitiesDirectory({
  initialCluster = "all",
}: OpportunitiesDirectoryProps) {
  const {
    locale,
    opportunities,
    opportunitiesLoading,
    todayDate,
    currentUser,
    addTodo,
  } = useApp();
  const isId = locale === "id";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<OpportunityCategory | "all">("all");
  const [cluster, setCluster] = useState<TrackId | "all">(initialCluster);
  const [showClosed, setShowClosed] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<OpportunityListing | null>(
    null
  );
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const today = todayDate || "2026-01-01";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return opportunities
      .filter((op) => !op.isArchived)
      .filter((op) => (showClosed ? true : op.deadline >= today))
      .filter((op) => (category === "all" ? true : op.category === category))
      .filter((op) =>
        cluster === "all" ? true : op.tracks.includes(cluster)
      )
      .filter((op) => {
        if (!q) return true;
        return (
          op.title.id.toLowerCase().includes(q) ||
          op.title.en.toLowerCase().includes(q) ||
          op.summary.id.toLowerCase().includes(q) ||
          op.summary.en.toLowerCase().includes(q) ||
          op.organizer.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [opportunities, showClosed, today, category, cluster, query]);

  const handleAddToTodo = (op: OpportunityListing) => {
    addTodo(op.title[locale], op.organizer, op.deadline);
    setSavedNoticeId(op.id);
    window.setTimeout(() => setSavedNoticeId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="rounded-[24px] border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Icon
              name="search"
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-light-outline"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isId
                  ? "Cari lomba moot court, PKPA, contract drafting, seminar..."
                  : "Search moot court, certifications, workshops..."
              }
              className="w-full rounded-full border border-light-outline-variant bg-white py-2.5 pl-10 pr-4 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-light-outline-variant bg-white px-3.5 py-2 text-xs font-medium text-light-on-surface-variant md:self-auto">
            <input
              type="checkbox"
              checked={showClosed}
              onChange={(e) => setShowClosed(e.target.checked)}
              className="h-3.5 w-3.5 accent-light-primary"
            />
            {isId ? "Tampilkan tenggat lewat" : "Show closed deadlines"}
          </label>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: isId ? "Semua Jenis" : "All Types" },
              { id: "competition", label: isId ? "Lomba" : "Competition" },
              { id: "certification", label: isId ? "Sertifikasi" : "Certification" },
              { id: "event", label: "Event" },
            ] as const
          ).map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-[background-color,color] duration-120 ${
                  active
                    ? "bg-light-primary text-white"
                    : "border border-light-outline-variant bg-white text-light-on-surface-variant hover:border-light-primary/60"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 5 Parent Legal Cluster Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCluster("all")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-[background-color,color] duration-120 ${
              cluster === "all"
                ? "bg-tunas-gold/25 text-light-on-tertiary-container ring-1 ring-light-tertiary/40"
                : "bg-white/80 text-light-outline hover:text-light-on-surface"
            }`}
          >
            {isId ? "Semua Kluster (5)" : "All Clusters (5)"}
          </button>
          {PARENT_CLUSTER_ORDER.map((cid) => {
            const active = cluster === cid;
            return (
              <button
                key={cid}
                type="button"
                onClick={() => setCluster(cid)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-[background-color,color] duration-120 ${
                  active
                    ? "bg-tunas-gold/25 text-light-on-tertiary-container ring-1 ring-light-tertiary/40"
                    : "bg-white/80 text-light-on-surface-variant hover:bg-white"
                }`}
              >
                {PARENT_CLUSTER_LABELS[cid][locale]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-light-on-surface-variant">
        <span className="font-mono tabular-nums">
          {filtered.length}{" "}
          {isId ? "peluang ditemukan" : "opportunities found"}
        </span>
        {(query || category !== "all" || cluster !== "all") ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setCluster("all");
            }}
            className="font-medium text-light-primary hover:underline"
          >
            {isId ? "Reset filter" : "Reset filters"}
          </button>
        ) : null}
      </div>

      {/* Grid */}
      {opportunitiesLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 rounded-[24px] border border-light-outline-variant bg-light-surface-container-low"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-light-outline-variant bg-light-surface-container-low px-6 py-12 text-center">
          <p className="font-display text-2xl font-semibold text-light-on-surface">
            {isId
              ? "Belum ada peluang yang cocok dengan filter ini"
              : "No opportunities match these filters"}
          </p>
          <p className="mt-1.5 text-sm text-light-on-surface-variant">
            {isId
              ? "Coba pilih kluster lain atau tampilkan juga tenggat yang sudah lewat."
              : "Try another cluster or toggle closed deadlines."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((op) => {
            const isClosed = op.deadline < today;
            return (
              <article
                key={op.id}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-light-outline-variant bg-white transition-[transform,border-color] duration-160 hover:-translate-y-[2px] hover:border-light-primary/60"
              >
                <div className="relative h-36 w-full overflow-hidden bg-light-surface-container">
                  <img
                    src={getThumbnail(op.id)}
                    alt={op.title[locale]}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-light-primary shadow-xs">
                      {getCategoryLabel(op.category, locale)}
                    </span>
                    {isClosed ? (
                      <span className="rounded-full bg-light-error-container px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-light-on-error-container">
                        {isId ? "Tutup" : "Closed"}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-light-outline">
                    <span className="truncate">{op.organizer}</span>
                    <span className="shrink-0 tabular-nums">{op.deadline}</span>
                  </div>

                  <h3 className="mt-2 font-display text-[20px] font-semibold leading-snug text-light-on-surface">
                    {op.title[locale]}
                  </h3>

                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-light-on-surface-variant">
                    {op.summary[locale]}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {op.tracks.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-light-surface-container px-2.5 py-0.5 text-[10px] font-medium text-light-on-surface-variant"
                      >
                        {PARENT_CLUSTER_LABELS[t][locale]}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-light-outline-variant/60 pt-3.5">
                    <button
                      type="button"
                      onClick={() => setSelectedOpp(op)}
                      className="text-xs font-semibold text-light-primary hover:underline"
                    >
                      {isId ? "Lihat Detail" : "View Details"}
                    </button>

                    <a
                      href={op.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-light-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-[background-color] duration-120 hover:bg-light-primary-container"
                    >
                      {isId ? "Tautan Resmi" : "Official Link"}
                      <Icon name="external" size={12} />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Opportunity Detail Modal */}
      <Modal
        open={Boolean(selectedOpp)}
        onClose={() => setSelectedOpp(null)}
        badge={
          selectedOpp
            ? `${getCategoryLabel(selectedOpp.category, locale)} · ${
                selectedOpp.deadline
              }`
            : undefined
        }
        title={selectedOpp?.title[locale]}
        maxWidthClass="max-w-lg"
      >
        {selectedOpp ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container px-3 py-1 font-medium">
                <Icon name="school" size={13} />
                {selectedOpp.organizer}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-tunas-cream px-3 py-1 font-mono text-[11px] text-light-tertiary">
                {selectedOpp.sourceType === "instagram" ? "Instagram" : "Website"}:{" "}
                {selectedOpp.sourceHandle}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-light-on-surface">
              {selectedOpp.summary[locale]}
            </p>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-light-outline">
                {isId ? "Kluster Karier Terkait" : "Matched Legal Clusters"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedOpp.tracks.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-light-surface-variant px-3 py-1 text-xs font-medium text-light-primary"
                  >
                    {PARENT_CLUSTER_LABELS[t][locale]}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-light-outline-variant/60 pt-4">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => handleAddToTodo(selectedOpp)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-light-primary/40 bg-light-surface-variant/60 px-4 py-2 text-xs font-semibold text-light-primary hover:bg-light-surface-variant"
                >
                  <Icon
                    name={savedNoticeId === selectedOpp.id ? "check" : "checklist"}
                    size={14}
                  />
                  {savedNoticeId === selectedOpp.id
                    ? isId
                      ? "Tersimpan di To-Do!"
                      : "Added to To-Do!"
                    : isId
                      ? "Simpan ke To-Do Dashboard"
                      : "Save to Dashboard To-Do"}
                </button>
              ) : null}
              <a
                href={selectedOpp.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-white hover:bg-light-primary-container"
              >
                {isId ? "Buka Pendaftaran Resmi" : "Open Official Registration"}
                <Icon name="external" size={13} />
              </a>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
