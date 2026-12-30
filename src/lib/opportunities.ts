import type { BilingualText, Locale, OpportunityCategory } from "@/types/legit";

export const CATEGORY_LABEL: Record<OpportunityCategory, BilingualText> = {
  competition: { id: "Lomba", en: "Competition" },
  certification: { id: "Sertifikasi", en: "Certification" },
  event: { id: "Event", en: "Event" },
};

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
