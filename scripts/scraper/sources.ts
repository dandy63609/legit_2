import { publicUrl, urlKey, type ListingSource } from "../../supabase/functions/_shared/listing";
import {
  APIFY_DAILY_LIMIT_USD,
  EXCLUDED_DOMAINS,
  HASHTAGS,
  HASHTAGS_PER_DAY,
  POSTS_PER_HASHTAG,
  RESULTS_PER_SEARCH,
  SEARCHES,
  SEARCHES_PER_DAY,
} from "./config";

/** Something to read: a web page still to be opened, or a post that already has its text. */
export interface Lead {
  source: ListingSource;
  url: string;
  key: string;
  handle: string;
  text?: string;
}

/** Takes the next `count` entries each day, going round the list. */
export function pickForDay<T>(list: readonly T[], count: number, now: Date): T[] {
  const day = Math.floor(now.getTime() / 86_400_000);
  return Array.from({ length: Math.min(count, list.length) }, (_, i) => list[(day * count + i) % list.length]);
}

/** From October, organizers are already announcing next year's events. */
export const searchYear = (now: Date) => now.getUTCFullYear() + (now.getUTCMonth() >= 9 ? 1 : 0);

export async function postJson(url: string, headers: Record<string, string>, body: unknown, timeoutMs: number) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new HttpStatusError(res.status, (await res.text()).slice(0, 200));
  return res.json();
}

export class HttpStatusError extends Error {
  constructor(readonly status: number, detail: string) {
    super(`HTTP ${status} ${detail}`);
  }
}

function addLead(leads: Map<string, Lead>, lead: Omit<Lead, "key">) {
  const key = urlKey(lead.url);
  if (key && !leads.has(key)) leads.set(key, { ...lead, key });
}

export async function searchWeb(apiKey: string, now: Date, onError: (message: string) => void): Promise<Lead[]> {
  const leads = new Map<string, Lead>();
  for (const template of pickForDay(SEARCHES, SEARCHES_PER_DAY, now)) {
    const query = template.replace("{year}", String(searchYear(now)));
    try {
      const data = await postJson(
        "https://api.tavily.com/search",
        { Authorization: `Bearer ${apiKey}` },
        {
          query,
          search_depth: "basic",
          country: "indonesia",
          max_results: RESULTS_PER_SEARCH,
          exclude_domains: EXCLUDED_DOMAINS,
        },
        60_000
      );
      for (const result of data.results ?? []) {
        const url = publicUrl(result.url);
        if (url) addLead(leads, { source: "website", url: url.href, handle: url.hostname.replace(/^www\./, "") });
      }
    } catch (error) {
      onError(`Tavily "${query}": ${message(error)}`);
      // A bad key or a spent quota fails every other search too
      if (error instanceof HttpStatusError && [401, 403, 432, 433].includes(error.status)) break;
    }
  }
  return [...leads.values()];
}

/** Reads public hashtag posts through Apify. No Instagram account is involved. */
export async function searchInstagram(token: string, now: Date): Promise<Lead[]> {
  const params = new URLSearchParams({
    timeout: "240",
    maxItems: String(HASHTAGS_PER_DAY * POSTS_PER_HASHTAG),
    maxTotalChargeUsd: String(APIFY_DAILY_LIMIT_USD),
  });
  const posts: unknown = await postJson(
    `https://api.apify.com/v2/actors/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?${params}`,
    { Authorization: `Bearer ${token}` },
    { hashtags: pickForDay(HASHTAGS, HASHTAGS_PER_DAY, now), resultsType: "posts", resultsLimit: POSTS_PER_HASHTAG },
    290_000
  );
  const leads = new Map<string, Lead>();
  for (const post of Array.isArray(posts) ? posts : []) {
    const url = post?.url ?? (post?.shortCode && `https://www.instagram.com/p/${post.shortCode}/`);
    if (typeof url !== "string" || typeof post.caption !== "string" || post.caption.length < 40) continue;
    const posted = typeof post.timestamp === "string" ? `Diposting ${post.timestamp.slice(0, 10)}. ` : "";
    addLead(leads, {
      source: "instagram",
      url,
      handle: typeof post.ownerUsername === "string" ? `@${post.ownerUsername}` : "",
      text: posted + post.caption.slice(0, 3000),
    });
  }
  return [...leads.values()];
}

export const message = (error: unknown) => (error instanceof Error ? error.message : String(error));
