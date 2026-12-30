/**
 * Finds new opportunities for law students and sends them to the review queue in /admin.
 * Started from the search button in /admin, which runs .github/workflows/scrape-opportunities.yml. Setup: scripts/scraper/README.md
 *
 *   npm run scrape             full run
 *   npm run scrape -- --dry    prints what it finds and saves nothing
 */
import { jakartaDate, type Candidate, type ListingSource } from "../../supabase/functions/_shared/listing";
import {
  AI_CALL_SPACING_MS,
  AI_CALLS_PER_RUN,
  DEFAULT_GEMINI_MODEL,
  ITEMS_PER_AI_CALL,
  PAGES_PER_RUN,
} from "./config";
import { extract, type ReadLead } from "./extract";
import { checkLinks, readPages } from "./pages";
import { HttpStatusError, message, postJson, searchInstagram, searchWeb, type Lead } from "./sources";

const dry = process.argv.includes("--dry");
const now = new Date();
const today = jakartaDate(now);
// GitHub counts the runs, so each one continues where the last stopped, even twice on one day
const turn = Number(process.env.GITHUB_RUN_NUMBER) || Math.floor(now.getTime() / 86_400_000);

const optional = (name: string) => process.env[name]?.trim() || undefined;
function required(name: string): string {
  const value = optional(name);
  if (!value) throw new Error(`Missing setting: ${name}. See scripts/scraper/README.md`);
  return value;
}

const errors: string[] = [];
const report = (text: string) => {
  console.error(`! ${text}`);
  errors.push(text);
};

const empty = () => ({ found: 0, new: 0, read: 0, items: 0 });
const counts: Record<ListingSource, ReturnType<typeof empty>> = { website: empty(), instagram: empty() };
const seen: Record<ListingSource, string[]> = { website: [], instagram: [] };
const items: Candidate[] = [];

async function ingest<T>(body: object): Promise<T> {
  return postJson(required("SCRAPE_INGEST_URL"), { "x-scraper-token": required("SCRAPER_TOKEN") }, body, 60_000);
}

async function collect(): Promise<Lead[]> {
  const leads = await searchWeb(required("TAVILY_API_KEY"), now, turn, report);

  const apifyToken = optional("APIFY_TOKEN");
  if (optional("INSTAGRAM_ENABLED") === "true" && apifyToken) {
    try {
      leads.push(...(await searchInstagram(apifyToken, turn)));
    } catch (error) {
      report(`Instagram: ${message(error)}`);
    }
  } else {
    console.log("Instagram is switched off.");
  }
  for (const lead of leads) counts[lead.source].found += 1;
  return leads;
}

async function keepUnseen(leads: Lead[]): Promise<Lead[]> {
  let fresh = leads;
  if (!dry && leads.length) {
    const { keys } = await ingest<{ keys: string[] }>({ action: "unseen", keys: leads.map((l) => l.key) });
    const unseen = new Set(keys);
    fresh = leads.filter((l) => unseen.has(l.key));
  }
  for (const lead of fresh) counts[lead.source].new += 1;
  return fresh;
}

/** Adds page text. Pages that can't be read are marked as seen so they aren't tried every time. */
async function read(leads: Lead[]): Promise<ReadLead[]> {
  const pages = leads.filter((l) => l.source === "website").slice(0, PAGES_PER_RUN);
  const texts = await readPages(pages.map((l) => l.url));
  const ready: ReadLead[] = [];
  // Posts first: there are fewer of them, so they never miss out on the AI limit
  for (const lead of [...leads.filter((l) => l.source === "instagram"), ...pages]) {
    const text = lead.text ?? texts.get(lead.url);
    if (text) {
      counts[lead.source].read += 1;
      ready.push({ ...lead, text });
    } else {
      seen[lead.source].push(lead.key);
    }
  }
  return ready;
}

/** Returns false when the AI could not process anything at all. */
async function structure(leads: ReadLead[]): Promise<boolean> {
  const apiKey = required("GEMINI_API_KEY");
  const model = optional("GEMINI_MODEL") ?? DEFAULT_GEMINI_MODEL;
  let worked = !leads.length;
  for (let call = 0; call < AI_CALLS_PER_RUN; call += 1) {
    const batch = leads.slice(call * ITEMS_PER_AI_CALL, (call + 1) * ITEMS_PER_AI_CALL);
    if (!batch.length) break;
    if (call) await new Promise((resolve) => setTimeout(resolve, AI_CALL_SPACING_MS));
    try {
      const found = await extract(batch, { apiKey, model, today });
      for (const item of found) counts[item.source].items += 1;
      items.push(...found);
      worked = true;
      for (const lead of batch) seen[lead.source].push(lead.key);
    } catch (error) {
      // Not marked as seen, so this batch is tried again next time
      report(`Gemini: ${message(error)}`);
      if (error instanceof HttpStatusError && error.status !== 500 && error.status !== 503) break;
    }
  }
  return worked;
}

async function flagDeadLinks() {
  const links = await checkLinks(items.flatMap((i) => i.registrationUrl ?? []));
  for (const item of items) {
    if (item.registrationUrl && links.get(item.registrationUrl) === false) item.flags.push("link_unreachable");
  }
}

async function main() {
  let failed = false;
  try {
    const leads = await collect();
    const aiWorked = await structure(await read(await keepUnseen(leads)));
    failed = !aiWorked || (errors.length > 0 && !leads.length);
    await flagDeadLinks();
  } catch (error) {
    failed = true;
    report(message(error));
  }

  const status = failed ? "failed" : errors.length ? "partial" : "ok";
  console.log(JSON.stringify({ status, counts }, null, 2));
  if (dry) {
    console.log(JSON.stringify(items, null, 2));
  } else {
    const { queued } = await ingest<{ queued: number }>({
      action: "submit",
      run: { startedAt: now.toISOString(), status, counts, errors },
      seen,
      items,
    });
    console.log(`${queued} new listings are waiting for review.`);
  }
  // A red run makes GitHub email the team
  if (status === "failed") process.exitCode = 1;
}

main().catch((error) => {
  console.error(message(error));
  process.exitCode = 1;
});
