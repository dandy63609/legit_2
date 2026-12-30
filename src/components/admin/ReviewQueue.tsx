"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ProfessionPicker } from "@/components/admin/ProfessionPicker";
import { Icon } from "@/components/ui/Icon";
import { PARENT_CLUSTER_LABELS, PARENT_CLUSTER_ORDER } from "@/data/trees";
import {
  approveListing,
  loadReviewQueue,
  setRejected,
  type ListingFlag,
  type QueuedListing,
  type ReviewQueue as Queue,
} from "@/lib/reviewQueue";
import type { BilingualText, Locale, OpportunityCategory } from "@/types/legit";

/** What the two-week trial has to reach before the feed may be sold (prd-paid-tiers, section 6). */
const TRIAL_OPEN_LISTINGS = 40;
const TRIAL_WEEKLY_PER_CLUSTER = 5;
const STALE_AFTER_HOURS = 36;

const FLAG_TEXT: Record<ListingFlag, BilingualText> = {
  no_deadline: { id: "Tenggat tidak ditemukan", en: "No deadline found" },
  deadline_unverified: { id: "Tenggat perlu dicek", en: "Check the deadline" },
  event_date: { id: "Ini tanggal acara, cek batas daftarnya", en: "Event date, check when registration closes" },
  no_link: { id: "Tautan tidak ditemukan", en: "No link found" },
  link_unreachable: { id: "Tautan tidak bisa dibuka", en: "Link does not open" },
  personal_payment: { id: "Bayar ke rekening pribadi", en: "Payment to a personal account" },
  possible_duplicate: { id: "Mungkin sudah ada", en: "Possible repeat" },
};

const CATEGORIES: { id: OpportunityCategory; label: BilingualText }[] = [
  { id: "competition", label: { id: "Lomba", en: "Competition" } },
  { id: "certification", label: { id: "Sertifikasi", en: "Certification" } },
  { id: "event", label: { id: "Event / Seminar", en: "Event / Seminar" } },
];

const ERROR_TEXT: Record<string, BilingualText> = {
  already_reviewed: {
    id: "Temuan ini sudah ditinjau admin lain. Muat ulang daftarnya.",
    en: "Another admin already reviewed this one. Reload the list.",
  },
  deadline_invalid: {
    id: "Tenggatnya sudah lewat atau belum diisi.",
    en: "The deadline has passed or is empty.",
  },
};

const FIELD =
  "w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-xs text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none";
const LABEL = "flex flex-col gap-1 text-xs font-medium text-light-on-surface";

function errorText(error: unknown, locale: Locale): string {
  const message = (error as { message?: string } | null)?.message ?? "";
  const known = Object.keys(ERROR_TEXT).find((code) => message.includes(code));
  if (known) return ERROR_TEXT[known][locale];
  return locale === "id" ? "Gagal menyimpan. Coba lagi." : "Couldn't save. Try again.";
}

function ListingCard({
  item,
  locale,
  today,
  adminId,
  onApproved,
  onRejected,
}: {
  item: QueuedListing;
  locale: Locale;
  today: string;
  adminId: string;
  onApproved: (item: QueuedListing) => void;
  onRejected: (item: QueuedListing) => void;
}) {
  const isId = locale === "id";
  const [draft, setDraft] = useState({
    title_id: item.title_id,
    title_en: item.title_en,
    summary_id: item.summary_id,
    summary_en: item.summary_en,
    organizer: item.organizer,
    category: item.category,
    tree_ids: item.tree_ids,
    deadline: item.deadline ?? "",
    registration_url: item.registration_url ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (change: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...change }));

  const missing = !draft.deadline
    ? isId ? "Isi tenggat dulu." : "Add a deadline first."
    : draft.deadline < today
      ? isId ? "Tenggatnya sudah lewat." : "The deadline has passed."
      : !/^https?:\/\/.+/i.test(draft.registration_url.trim())
        ? isId ? "Isi tautan pendaftaran atau sumbernya." : "Add a registration or source link."
        : !draft.tree_ids.length
          ? isId ? "Pilih minimal satu profesi." : "Pick at least one profession."
          : !draft.title_id.trim() || !draft.summary_id.trim() || !draft.organizer.trim()
            ? isId ? "Lengkapi judul, ringkasan, dan penyelenggara." : "Complete the title, summary and organizer."
            : null;

  const run = async (action: () => Promise<void>, done: () => void) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      done();
    } catch (e) {
      setError(errorText(e, locale));
      setBusy(false);
    }
  };

  const approve = () =>
    run(
      () =>
        approveListing(item.id, {
          ...draft,
          title_id: draft.title_id.trim(),
          title_en: draft.title_en.trim() || draft.title_id.trim(),
          summary_id: draft.summary_id.trim(),
          summary_en: draft.summary_en.trim() || draft.summary_id.trim(),
          organizer: draft.organizer.trim(),
          registration_url: draft.registration_url.trim(),
        }),
      () => onApproved(item)
    );

  return (
    <li className="flex flex-col gap-4 rounded-lg border border-light-outline-variant/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-light-on-surface-variant">
          {item.source === "instagram" ? "Instagram" : "Website"} · {item.source_handle}
        </span>
        {item.flags.map((flag) => (
          <span
            key={flag}
            className="rounded-full bg-light-tertiary-container px-2.5 py-0.5 text-xs font-medium text-light-on-tertiary-container"
          >
            {FLAG_TEXT[flag][locale]}
            {flag === "possible_duplicate" && item.similar_to ? `: ${item.similar_to}` : ""}
          </span>
        ))}
        <a
          href={item.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-light-primary underline-offset-4 hover:underline"
        >
          {isId ? "Buka sumber" : "Open source"}
          <Icon name="external" size={12} />
        </a>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`${LABEL} sm:col-span-2`}>
          {isId ? "Judul" : "Title (Indonesian)"}
          <input
            value={draft.title_id}
            onChange={(e) => set({ title_id: e.target.value })}
            className={`${FIELD} text-sm font-semibold`}
          />
        </label>
        <label className={LABEL}>
          {isId ? "Tenggat" : "Deadline"}
          <input
            type="date"
            min={today}
            value={draft.deadline}
            onChange={(e) => set({ deadline: e.target.value })}
            className={FIELD}
          />
          <span className="font-normal text-light-on-surface-variant">
            {item.deadline_quote
              ? `${isId ? "Tertulis di sumber" : "The source says"}: “${item.deadline_quote}”`
              : isId
                ? "Sumbernya tidak menyebut tanggal dengan jelas."
                : "The source gives no clear date."}
          </span>
        </label>
        <label className={LABEL}>
          {isId ? "Tautan pendaftaran" : "Registration link"}
          <input
            type="url"
            value={draft.registration_url}
            onChange={(e) => set({ registration_url: e.target.value })}
            className={FIELD}
          />
          {/^https?:\/\/.+/i.test(draft.registration_url) && (
            <a
              href={draft.registration_url}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start font-normal text-light-primary underline underline-offset-4"
            >
              {isId ? "Coba buka tautan" : "Try this link"}
            </a>
          )}
        </label>
        <label className={LABEL}>
          {isId ? "Penyelenggara" : "Organizer"}
          <input value={draft.organizer} onChange={(e) => set({ organizer: e.target.value })} className={FIELD} />
        </label>
        <label className={LABEL}>
          {isId ? "Kategori" : "Category"}
          <select
            value={draft.category}
            onChange={(e) => set({ category: e.target.value as OpportunityCategory })}
            className={FIELD}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label[locale]}
              </option>
            ))}
          </select>
        </label>
        <label className={`${LABEL} sm:col-span-2`}>
          {isId ? "Ringkasan" : "Summary (Indonesian)"}
          <textarea
            rows={2}
            value={draft.summary_id}
            onChange={(e) => set({ summary_id: e.target.value })}
            className={FIELD}
          />
        </label>
      </div>

      <details className="text-xs">
        <summary className="cursor-pointer font-medium text-light-primary">
          {isId ? "Versi bahasa Inggris" : "English version"}
        </summary>
        <div className="mt-3 flex flex-col gap-3">
          <label className={LABEL}>
            {isId ? "Judul (Inggris)" : "Title (English)"}
            <input value={draft.title_en} onChange={(e) => set({ title_en: e.target.value })} className={FIELD} />
          </label>
          <label className={LABEL}>
            {isId ? "Ringkasan (Inggris)" : "Summary (English)"}
            <textarea
              rows={2}
              value={draft.summary_en}
              onChange={(e) => set({ summary_en: e.target.value })}
              className={FIELD}
            />
          </label>
        </div>
      </details>

      <ProfessionPicker value={draft.tree_ids} onChange={(tree_ids) => set({ tree_ids })} locale={locale} />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy || missing !== null}
          onClick={approve}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="check" size={14} />
          {isId ? "Setujui dan tayangkan" : "Approve and publish"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => run(() => setRejected(item.id, true, adminId), () => onRejected(item))}
          className="rounded-full border border-light-outline-variant px-5 py-2.5 text-xs font-semibold text-light-error hover:bg-light-error-container disabled:opacity-50"
        >
          {isId ? "Tolak" : "Reject"}
        </button>
        <p role="status" className={`text-xs ${error ? "text-light-error" : "text-light-on-surface-variant"}`}>
          {error ?? missing}
        </p>
      </div>
    </li>
  );
}

/** Finds from the daily scraper, waiting for an admin to approve, fix or reject them. */
export function ReviewQueue({
  locale,
  today,
  adminId,
  openListings,
  onPublished,
}: {
  locale: Locale;
  today: string;
  adminId: string;
  openListings: number;
  onPublished: () => void;
}) {
  const isId = locale === "id";
  const [queue, setQueue] = useState<Queue | null>(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [lastRejected, setLastRejected] = useState<QueuedListing | null>(null);

  const load = useCallback(
    () =>
      loadReviewQueue(today).then(
        (q) => {
          setQueue(q);
          setLoadedAt(Date.now());
          setFailed(false);
        },
        () => setFailed(true)
      ),
    [today]
  );

  useEffect(() => {
    void load();
  }, [load]);

  const remove = (id: string) =>
    setQueue((q) => q && { ...q, waiting: q.waiting.filter((w) => w.id !== id) });

  const undo = async () => {
    if (!lastRejected) return;
    await setRejected(lastRejected.id, false, adminId).catch(() => undefined);
    setLastRejected(null);
    await load();
  };

  const lastRun = queue?.lastRun;
  const stale = lastRun && loadedAt - Date.parse(lastRun.finished_at) > STALE_AFTER_HOURS * 3_600_000;
  const found = (source: "website" | "instagram") => lastRun?.counts[source]?.items ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-[24px] font-semibold text-light-on-surface">
            {isId ? "Temuan yang menunggu ditinjau" : "Finds waiting for review"}
            {queue ? ` (${queue.waiting.length})` : ""}
          </h2>
          <p className="text-xs text-light-on-surface-variant">
            {isId
              ? "Buka sumbernya, cocokkan tenggat dan tautan, lalu setujui. Mahasiswa baru melihatnya setelah kamu setujui."
              : "Open the source, check the deadline and link, then approve. Students only see it after you approve it."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant px-4 py-2 text-xs font-semibold text-light-primary hover:bg-light-surface-container-low"
        >
          <Icon name="refresh" size={14} />
          {isId ? "Muat ulang" : "Reload"}
        </button>
      </div>

      {failed && (
        <p role="alert" className="rounded-lg bg-light-error-container px-4 py-3 text-xs text-light-on-error-container">
          {isId
            ? "Daftar temuan belum bisa dibuka. Pastikan migrasi 006 sudah dijalankan di Supabase."
            : "The queue couldn't be opened. Check that migration 006 has been run in Supabase."}
        </p>
      )}

      {queue && (
        <>
          <div className="flex flex-col gap-3 rounded-lg bg-light-surface-container-low p-4 text-xs text-light-on-surface">
            <p>
              {lastRun ? (
                <>
                  {isId ? "Pencarian terakhir" : "Last search"}{" "}
                  <strong>
                    {new Date(lastRun.finished_at).toLocaleString(isId ? "id-ID" : "en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Jakarta",
                    })}{" "}
                    WIB
                  </strong>
                  {isId
                    ? `: ${found("website")} temuan dari website, ${found("instagram")} dari Instagram, ${lastRun.counts.queued ?? 0} baru masuk daftar ini.`
                    : `: ${found("website")} finds from websites, ${found("instagram")} from Instagram, ${lastRun.counts.queued ?? 0} new in this list.`}
                </>
              ) : isId ? (
                "Pencarian harian belum pernah berjalan."
              ) : (
                "The daily search has not run yet."
              )}
            </p>
            {stale && (
              <p className="font-semibold text-light-error">
                {isId
                  ? "Pencarian harian sudah lebih dari 36 jam tidak berjalan. Cek tab Actions di GitHub."
                  : "The daily search hasn't run for over 36 hours. Check the Actions tab on GitHub."}
              </p>
            )}
            {lastRun && lastRun.errors.length > 0 && (
              <details>
                <summary className="cursor-pointer font-semibold text-light-error">
                  {lastRun.status === "failed"
                    ? isId ? "Pencarian terakhir gagal" : "The last search failed"
                    : isId ? "Sebagian pencarian terakhir gagal" : "Part of the last search failed"}
                </summary>
                <ul className="mt-2 list-disc pl-5 text-light-on-surface-variant wrap-anywhere">
                  {lastRun.errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </details>
            )}
            <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-light-outline-variant/60 pt-3 tabular-nums">
              <div className="flex gap-1.5">
                <dt className="text-light-on-surface-variant">{isId ? "Peluang terbuka" : "Open listings"}</dt>
                <dd className="font-semibold">
                  {openListings}/{TRIAL_OPEN_LISTINGS}
                </dd>
              </div>
              {PARENT_CLUSTER_ORDER.map((id) => (
                <div key={id} className="flex gap-1.5">
                  <dt className="text-light-on-surface-variant">{PARENT_CLUSTER_LABELS[id][locale]}</dt>
                  <dd className="font-semibold">
                    {queue.approvedThisWeek[id]}/{TRIAL_WEEKLY_PER_CLUSTER}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-light-on-surface-variant">
              {isId
                ? "Target uji coba: jumlah peluang terbuka, lalu yang disetujui per kluster dalam 7 hari terakhir."
                : "Trial targets: open listings, then approvals per cluster in the last 7 days."}
            </p>
          </div>

          {lastRejected && (
            <p role="status" className="flex flex-wrap items-center gap-3 text-xs text-light-on-surface-variant">
              {isId ? `“${lastRejected.title_id}” ditolak.` : `“${lastRejected.title_id}” was rejected.`}
              <button
                type="button"
                onClick={() => void undo()}
                className="font-semibold text-light-primary underline underline-offset-4"
              >
                {isId ? "Batalkan" : "Undo"}
              </button>
            </p>
          )}

          {queue.waiting.length ? (
            <ul className="flex flex-col gap-4">
              {queue.waiting.map((item) => (
                <ListingCard
                  key={item.id}
                  item={item}
                  locale={locale}
                  today={today}
                  adminId={adminId}
                  onApproved={() => {
                    onPublished();
                    void load();
                  }}
                  onRejected={(r) => {
                    remove(r.id);
                    setLastRejected(r);
                  }}
                />
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-light-outline-variant px-4 py-8 text-center text-xs text-light-on-surface-variant">
              {isId ? "Semua temuan sudah ditinjau." : "Everything has been reviewed."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
