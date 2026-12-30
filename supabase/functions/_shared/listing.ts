/**
 * Rules for scraped opportunities, used by the daily scraper, the scrape-ingest function and
 * the admin review queue. Keep this file free of imports so all three can load it.
 */
export const TREE_IDS = [
  "jati", "ulin", "trembesi", "bakau", "mahoni", "mangga", "cemara", "pinus",
  "kenari", "kayu_manis", "kelapa", "ketapang", "gaharu", "flamboyan", "karet", "cendana",
] as const;

export const CATEGORIES = ["competition", "certification", "event"] as const;

/** Reasons an admin should look twice before approving. */
export const FLAGS = [
  "no_deadline",
  "deadline_unverified",
  "event_date",
  "no_link",
  "link_unreachable",
  "personal_payment",
  "possible_duplicate",
] as const;

export type ListingTreeId = (typeof TREE_IDS)[number];
export type ListingCategory = (typeof CATEGORIES)[number];
export type ListingFlag = (typeof FLAGS)[number];
export type ListingSource = "website" | "instagram";

export interface Candidate {
  source: ListingSource;
  sourceUrl: string;
  sourceHandle: string;
  titleId: string;
  titleEn: string;
  summaryId: string;
  summaryEn: string;
  organizer: string;
  category: ListingCategory;
  treeIds: ListingTreeId[];
  deadline: string | null;
  /** The words on the page that state the deadline, so an admin can check it at a glance. */
  deadlineQuote: string;
  registrationUrl: string | null;
  flags: ListingFlag[];
}

/** Today's date in Jakarta as YYYY-MM-DD. */
export const jakartaDate = (now = new Date()) =>
  new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);

export function isRealDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Accepts only http(s) addresses on a public host name, never raw IPs or localhost. */
export function publicUrl(value: unknown): URL | null {
  if (typeof value !== "string" || value.length > 2000) return null;
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.replace(/\.$/, "");
  // The last label of a public name always contains a letter, which rules out every IP form
  if (!/\.[a-z][a-z0-9-]*$/i.test(host) || /\.(local|localhost|internal)$/i.test(host)) return null;
  return url;
}

/** One key per page: ignores http/https, www, tracking parameters, fragments and trailing slashes. */
export function urlKey(value: string): string | null {
  const url = publicUrl(value);
  if (!url) return null;
  const params = [...url.searchParams]
    .filter(([name]) => !/^(utm_.*|fbclid|gclid|igsh|igshid|ref)$/i.test(name))
    .sort(([a], [b]) => a.localeCompare(b));
  const query = new URLSearchParams(params).toString();
  const host = url.host.toLowerCase().replace(/^www\./, "");
  return host + url.pathname.replace(/\/+$/, "") + (query ? `?${query}` : "");
}

const words = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

/** Same title and deadline means the same listing, however it was punctuated. */
export const fingerprint = (title: string, deadline: string | null) =>
  `${words(title).join(" ")}|${deadline ?? ""}`;

/** Share of words two titles have in common, from 0 to 1. */
export function titleSimilarity(a: string, b: string): number {
  const x = new Set(words(a));
  const y = new Set(words(b));
  const shared = [...x].filter((word) => y.has(word)).length;
  return shared ? shared / (x.size + y.size - shared) : 0;
}

export interface KnownListing {
  title: string;
  titleEn: string;
  organizer: string;
  deadline: string | null;
  link: string | null;
}

/** Announcements often translate the title, so the closer of the two languages counts. */
const sameness = (a: KnownListing, b: KnownListing) =>
  Math.max(titleSimilarity(a.title, b.title), titleSimilarity(a.titleEn, b.titleEn));

const sameDeadline = (a: KnownListing, b: KnownListing) => a.deadline !== null && a.deadline === b.deadline;

/** Same link, same deadline and a similar title: certain enough to leave out without asking an admin. */
export function isRepeat(item: KnownListing, known: KnownListing[]): boolean {
  const key = item.link && urlKey(item.link);
  return known.some(
    (k) => key && k.link && urlKey(k.link) === key && sameDeadline(item, k) && sameness(item, k) >= 0.5
  );
}

/** Finds a listing that is probably the same event announced elsewhere. */
export const findDuplicate = (item: KnownListing, known: KnownListing[]) =>
  known.find((k) => {
    const similarity = sameness(item, k);
    if (similarity >= 0.8) return true;
    if (!sameDeadline(item, k)) return false;
    return similarity >= 0.5 || (similarity >= 0.3 && titleSimilarity(item.organizer, k.organizer) >= 0.5);
  });

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Rebuilds a candidate from untrusted JSON. Returns null when it could never become a listing. */
export function parseCandidate(value: unknown, today: string): Candidate | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const sourceUrl = publicUrl(v.sourceUrl);
  const titleId = text(v.titleId, 200);
  const summaryId = text(v.summaryId, 600);
  const organizer = text(v.organizer, 160);
  const category = CATEGORIES.find((c) => c === v.category);
  const treeIds = TREE_IDS.filter((id) => Array.isArray(v.treeIds) && v.treeIds.includes(id));
  if (!sourceUrl || !titleId || !summaryId || !organizer || !category || !treeIds.length) return null;

  const deadline = isRealDate(v.deadline) ? v.deadline : null;
  if (deadline && deadline < today) return null;
  const registrationUrl = publicUrl(v.registrationUrl)?.href ?? null;

  const flags = new Set(FLAGS.filter((f) => Array.isArray(v.flags) && v.flags.includes(f)));
  if (!deadline) {
    flags.add("no_deadline");
    flags.delete("deadline_unverified");
    flags.delete("event_date");
  }
  if (!registrationUrl) {
    flags.add("no_link");
    flags.delete("link_unreachable");
  }
  return {
    source: v.source === "instagram" ? "instagram" : "website",
    sourceUrl: sourceUrl.href,
    sourceHandle: text(v.sourceHandle, 100),
    titleId,
    titleEn: text(v.titleEn, 200) || titleId,
    summaryId,
    summaryEn: text(v.summaryEn, 600) || summaryId,
    organizer,
    category,
    treeIds,
    deadline,
    deadlineQuote: text(v.deadlineQuote, 200),
    registrationUrl,
    flags: FLAGS.filter((f) => flags.has(f)),
  };
}
