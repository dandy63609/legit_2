import type { Locale } from "@/types/legit";

/** Whole days from `today` until `deadline` (both YYYY-MM-DD). */
export const getDaysLeft = (deadline: string, today: string) =>
  Math.round((Date.parse(deadline) - Date.parse(today)) / 86_400_000);

export const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
