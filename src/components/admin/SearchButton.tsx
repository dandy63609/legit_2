"use client";

import React, { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { scraper } from "@/lib/reviewQueue";
import type { BilingualText, Locale } from "@/types/legit";

const CHECK_EVERY_MS = 20_000;

const ERROR_TEXT: Record<string, BilingualText> = {
  not_configured: {
    id: "Tombol ini belum disiapkan. Simpan GITHUB_ACTIONS_TOKEN di Supabase.",
    en: "This button isn't set up yet. Save GITHUB_ACTIONS_TOKEN in Supabase.",
  },
  github_token_refused: {
    id: "GitHub menolak tokennya. Mungkin sudah kedaluwarsa atau izinnya kurang. Buat yang baru, lalu simpan di Supabase.",
    en: "GitHub refused the token. It may have expired or lack permission. Make a new one and save it in Supabase.",
  },
  search_failed: {
    id: "Pencarian gagal. Lihat penyebabnya di tab Actions di GitHub, lalu coba lagi.",
    en: "The search failed. See why in the Actions tab on GitHub, then try again.",
  },
};

const UNKNOWN_ERROR: BilingualText = {
  id: "Pencarian belum bisa dimulai. Coba lagi sebentar lagi.",
  en: "The search couldn't be started. Try again in a moment.",
};

/** Starts the opportunity search and waits for it, also when it was started elsewhere. */
export function SearchButton({ locale, onFinished }: { locale: Locale; onFinished: () => Promise<void> }) {
  const isId = locale === "id";
  const [state, setState] = useState<"idle" | "starting" | "running" | "done">("idle");
  /** The run before the one we started: GitHub needs a moment to list a new run. */
  const [previousId, setPreviousId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    // Problems are only worth showing once an admin presses the button
    scraper("status").then(
      (s) => active && s.running && setState((now) => (now === "idle" ? "running" : now)),
      () => undefined
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (state !== "running") return;
    const timer = setInterval(async () => {
      const latest = await scraper("status").catch(() => null);
      if (!latest || latest.running || latest.id === previousId) return;
      clearInterval(timer);
      setError(latest.failed ? "search_failed" : null);
      setState(latest.failed ? "idle" : "done");
      await onFinished();
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [state, previousId, onFinished]);

  const start = async () => {
    setState("starting");
    setError(null);
    try {
      setPreviousId((await scraper("start")).id);
      setState("running");
    } catch (e) {
      const code = e instanceof Error ? e.message : "";
      if (code === "already_running") {
        setPreviousId(null);
        setState("running");
      } else {
        setError(code || "server_error");
        setState("idle");
      }
    }
  };

  const busy = state === "starting" || state === "running";
  const status =
    state === "running"
      ? isId
        ? "Biasanya 7 sampai 10 menit. Halaman ini boleh ditutup, pencarian tetap jalan."
        : "Usually takes 7 to 10 minutes. You can close this page, the search keeps going."
      : state === "done"
        ? isId
          ? "Pencarian selesai. Daftar di bawah sudah diperbarui."
          : "The search is done. The list below is up to date."
        : isId
          ? "Cukup sekali sehari, supaya kuota gratis tidak habis."
          : "Once a day is enough, to stay within the free limits.";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={busy}
        onClick={() => void start()}
        className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon name="search" size={14} />
        {busy ? (isId ? "Sedang mencari…" : "Searching…") : isId ? "Cari peluang baru" : "Search for opportunities"}
      </button>
      <p role="status" className={`text-xs ${error ? "text-light-error" : "text-light-on-surface-variant"}`}>
        {error ? (ERROR_TEXT[error] ?? UNKNOWN_ERROR)[locale] : status}
      </p>
    </div>
  );
}
