"use client";

import React from "react";
import Link from "next/link";
import { gridCell, SlidingThumb } from "@/components/motion/SlidingThumb";
import { ClosenessTag } from "@/components/report/ReportCards";
import { Icon } from "@/components/ui/Icon";
import { CAREER_TREES } from "@/data/trees";
import { CATEGORY_LABEL, formatDate } from "@/lib/opportunities";
import { PRO_OPEN } from "@/lib/pro";
import type { OpportunityExample, TopThreeEntry } from "@/lib/topThree";
import { getOpportunityImage, TREE_IMAGE_MAP } from "@/lib/treeImages";
import type { Locale, TreeId } from "@/types/legit";

/** Chooses which of the three professions the text below it describes. */
export function TreeSwitch({
  entries,
  selected,
  onSelect,
  locale,
}: {
  entries: readonly TopThreeEntry[];
  selected: TreeId;
  onSelect: (id: TreeId) => void;
  locale: Locale;
}) {
  return (
    <div
      role="group"
      aria-label={locale === "id" ? "Pilih profesi" : "Choose a profession"}
      className="grid grid-cols-3 gap-1 rounded-full border border-light-outline-variant bg-light-surface-container p-1"
    >
      <SlidingThumb
        at={entries.findIndex(({ tree }) => tree.id === selected)}
        radius={16}
        className="bg-light-primary"
      />
      {entries.map(({ tree }, i) => (
        <button
          key={tree.id}
          type="button"
          style={gridCell(i)}
          aria-pressed={tree.id === selected}
          onClick={() => onSelect(tree.id)}
          className={`relative rounded-full px-2 py-2 text-center text-xs font-semibold transition-colors duration-200 ${
            tree.id === selected ? "text-white" : "text-light-on-surface-variant hover:text-light-on-surface"
          }`}
        >
          {tree.shortHubLabel[locale]}
        </button>
      ))}
    </div>
  );
}

/** The three closest professions side by side, none of them highlighted. */
export function TopThreeList({
  entries,
  onOpen,
  locale,
}: {
  entries: readonly TopThreeEntry[];
  onOpen: (id: TreeId) => void;
  locale: Locale;
}) {
  return (
    <ul className="grid items-stretch gap-3 md:grid-cols-3 md:gap-5">
      {entries.map(({ tree, closeness }) => (
        <li key={tree.id} className="flex">
          <button
            type="button"
            onClick={() => onOpen(tree.id)}
            className="flex w-full items-center gap-4 rounded-2xl border border-light-outline-variant bg-light-surface p-3 text-left shadow-xs transition-[translate,border-color] duration-120 hover:-translate-y-0.5 hover:border-light-primary md:flex-col md:justify-start md:p-6 md:text-center"
          >
            <img
              src={TREE_IMAGE_MAP[tree.id]}
              alt=""
              className="h-24 w-24 shrink-0 rounded-xl bg-tunas-cream object-contain p-1 md:h-40 md:w-40 md:rounded-full md:p-3"
            />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1 md:items-center">
              <ClosenessTag label={closeness[locale]} />
              <span className="font-display text-xl font-semibold leading-tight text-light-primary md:text-[28px]">
                {tree.treeName[locale]}
              </span>
              <span className="text-sm font-semibold text-light-on-surface md:text-base">
                {tree.profession[locale]}
              </span>
              <span className="text-xs leading-relaxed text-light-on-surface-variant md:text-sm">
                {tree.oneLineRole[locale]}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** All 16 professions in tree-number order. The student's three carry their label; nothing is ranked. */
export function TreeMap({
  entries,
  onOpen,
  locale,
}: {
  entries: readonly TopThreeEntry[];
  onOpen: (id: TreeId) => void;
  locale: Locale;
}) {
  return (
    <ul className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-4 md:gap-4">
      {CAREER_TREES.map((tree) => {
        const closeness = entries.find((entry) => entry.tree.id === tree.id)?.closeness;
        return (
          <li key={tree.id} className="flex">
            <button
              type="button"
              onClick={() => onOpen(tree.id)}
              className={`flex w-full flex-col items-start gap-1 rounded-xl border bg-light-surface p-3 text-left transition-[translate,border-color] duration-120 hover:-translate-y-0.5 hover:border-light-primary md:p-4 ${
                closeness ? "border-light-primary" : "border-light-outline-variant"
              }`}
            >
              <span className="flex w-full items-start justify-between gap-2">
                <img
                  src={`/images/tree_${tree.id}-wheel.webp`}
                  alt=""
                  loading="lazy"
                  className="h-14 w-14 rounded-full bg-tunas-cream object-cover"
                />
                {closeness ? <ClosenessTag label={closeness[locale]} /> : null}
              </span>
              <span className="mt-1 text-sm font-semibold leading-snug text-light-on-surface">
                {tree.profession[locale]}
              </span>
              <span className="text-xs text-light-on-surface-variant">{tree.treeName[locale]}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function ExampleOpportunities({
  examples,
  locale,
}: {
  examples: readonly OpportunityExample[];
  locale: Locale;
}) {
  const isId = locale === "id";
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-light-on-surface">
          {isId ? "Contoh peluang untukmu" : "Example opportunities for you"}
        </h2>
        <Link
          href="/dashboard?tab=peluang"
          className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary hover:underline"
        >
          {isId ? "Lihat semua peluang" : "See all opportunities"}
          <Icon name="arrow_forward" size={13} />
        </Link>
      </div>
      {examples.length === 0 ? (
        <p className="text-sm text-light-on-surface-variant">
          {isId ? "Belum ada peluang yang dibuka." : "Nothing is open right now."}
        </p>
      ) : (
        <ul className="grid items-stretch gap-4 md:grid-cols-3">
          {examples.map(({ opportunity, tree }, i) => (
            <li
              key={opportunity.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-light-outline-variant bg-light-surface shadow-xs"
            >
              <div className="relative h-32 w-full bg-tunas-cream md:h-40">
                <img
                  src={getOpportunityImage(opportunity.category, i)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
                <span className="absolute left-3 top-3 rounded-full bg-light-on-surface/85 px-2.5 py-1 text-[11px] font-medium text-white">
                  {CATEGORY_LABEL[opportunity.category][locale]}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-5">
                <p className="text-xs font-semibold text-light-primary">
                  {tree
                    ? `${isId ? "Sejalur" : "On the path of"}: ${tree.profession[locale]}`
                    : isId
                      ? "Jalur lain"
                      : "Another path"}
                </p>
                <h3 className="font-display text-lg font-semibold leading-snug text-light-on-surface">
                  {opportunity.title[locale]}
                </h3>
                <p className="text-xs text-light-on-surface-variant">
                  {isId ? "Tenggat" : "Due"} {formatDate(opportunity.deadline, locale)} · {opportunity.organizer}
                </p>
                <p className="line-clamp-2 text-xs text-light-on-surface-variant">
                  {opportunity.summary[locale]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Closes the free result: three equals leave one question open, which Premium answers.
 * `preview` lets admins open the test before Premium is on sale.
 */
export function PremiumOffer({ locale, preview }: { locale: Locale; preview: boolean }) {
  const isId = locale === "id";
  return (
    <section className="flex flex-col items-start gap-5 rounded-2xl bg-light-primary p-6 text-light-on-primary md:flex-row md:items-center md:justify-between md:p-8">
      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="font-display text-2xl font-semibold leading-snug text-balance md:text-[28px]">
          {isId ? (
            <>
              Tiga profesi ini <span className="whitespace-nowrap">sama-sama</span> dekat denganmu. Mana yang
              paling pas?
            </>
          ) : (
            "All three professions are close to you. Which one fits best?"
          )}
        </h2>
        <p className="text-sm leading-relaxed text-light-on-primary/90">
          {isId
            ? "Tes Premium berisi pertanyaan langsung tentang pekerjaannya, untuk membantumu memilih satu dari tiga."
            : "The Premium test asks direct questions about the work itself, to help you choose one of the three."}
        </p>
      </div>
      {PRO_OPEN || preview ? (
        <Link
          href="/premium"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-tunas-cream px-6 py-3 text-sm font-semibold text-light-primary transition-[scale,background-color] duration-120 hover:bg-white active:scale-[0.97]"
        >
          {preview
            ? isId
              ? "Buka tes Premium"
              : "Open the Premium test"
            : isId
              ? "Lihat Premium"
              : "See Premium"}
          <Icon name="arrow_forward" size={15} />
        </Link>
      ) : (
        <span className="shrink-0 rounded-full border border-tunas-cream/50 px-5 py-2.5 text-sm font-semibold text-tunas-cream">
          {isId ? "Segera hadir" : "Coming soon"}
        </span>
      )}
    </section>
  );
}
