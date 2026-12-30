import { adminClient, env, HttpError, json, must } from "../_shared/http.ts";
import {
  type Candidate,
  findDuplicate,
  fingerprint,
  isRepeat,
  jakartaDate,
  type KnownListing,
  parseCandidate,
} from "../_shared/listing.ts";

const MAX_URLS = 1000;
const MAX_ITEMS = 500;
const KNOWN_COLUMNS = "title_id, title_en, organizer, deadline, registration_url";

const encoder = new TextEncoder();
const sha256 = async (value: string) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));

/** Compares hashes so the time taken says nothing about the token. */
async function sameSecret(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([sha256(a), sha256(b)]);
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}

const strings = (value: unknown, max: number, length: number): string[] =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string").slice(0, max).map((v) => v.slice(0, length))
    : [];

function toRow(c: Candidate, runId: string, similarTo: KnownListing | undefined) {
  return {
    run_id: runId,
    fingerprint: fingerprint(c.titleId, c.deadline),
    source: c.source,
    source_url: c.sourceUrl,
    source_handle: c.sourceHandle,
    title_id: c.titleId,
    title_en: c.titleEn,
    summary_id: c.summaryId,
    summary_en: c.summaryEn,
    organizer: c.organizer,
    category: c.category,
    tree_ids: c.treeIds,
    deadline: c.deadline,
    deadline_quote: c.deadlineQuote,
    registration_url: c.registrationUrl,
    flags: similarTo ? [...c.flags.filter((f) => f !== "possible_duplicate"), "possible_duplicate"] : c.flags,
    similar_to: similarTo?.title ?? null,
  };
}

async function submit(body: Record<string, unknown>) {
  const db = adminClient();
  const today = jakartaDate();
  const run = (body.run ?? {}) as Record<string, unknown>;
  const startedAt = new Date(String(run.startedAt));
  if (Number.isNaN(startedAt.getTime()) || !["ok", "partial", "failed"].includes(String(run.status))) {
    throw new HttpError(400, "invalid_run");
  }

  const items = (Array.isArray(body.items) ? body.items : [])
    .slice(0, MAX_ITEMS)
    .map((item) => parseCandidate(item, today))
    .filter((item) => item !== null);

  const [open, earlier] = await Promise.all([
    db.from("opportunities").select(KNOWN_COLUMNS).eq("is_archived", false).gte("deadline", today),
    // Approved and rejected finds count too, so a decision doesn't have to be made twice
    db
      .from("opportunity_candidates")
      .select(KNOWN_COLUMNS)
      .or(`deadline.gte.${today},deadline.is.null`)
      .order("created_at", { ascending: false }),
  ]);
  const known: KnownListing[] = [...must(open)!, ...must(earlier)!].map((row) => ({
    title: row.title_id,
    titleEn: row.title_en,
    organizer: row.organizer,
    deadline: row.deadline,
    link: row.registration_url,
  }));

  const { id: runId } = must(
    await db
      .from("scrape_runs")
      .insert({
        started_at: startedAt.toISOString(),
        status: run.status,
        counts: run.counts ?? {},
        errors: strings(run.errors, 20, 300),
      })
      .select("id")
      .single()
  )!;

  const rows = new Map<string, ReturnType<typeof toRow>>();
  for (const item of items) {
    const listing: KnownListing = {
      title: item.titleId,
      titleEn: item.titleEn,
      organizer: item.organizer,
      deadline: item.deadline,
      link: item.registrationUrl,
    };
    if (isRepeat(listing, known)) continue;
    const row = toRow(item, runId, findDuplicate(listing, known));
    if (rows.has(row.fingerprint)) continue;
    rows.set(row.fingerprint, row);
    known.push(listing);
  }

  // Anything already queued, approved or rejected before is left exactly as it was
  const queued = rows.size
    ? must(
        await db
          .from("opportunity_candidates")
          .upsert([...rows.values()], { onConflict: "fingerprint", ignoreDuplicates: true })
          .select("id")
      )!.length
    : 0;
  must(
    await db
      .from("scrape_runs")
      .update({ counts: { ...(run.counts as object | undefined), queued } })
      .eq("id", runId)
  );

  // Last on purpose: if anything above fails, these pages are simply read again next time
  const seenAt = new Date().toISOString();
  const seen = new Map(
    (["website", "instagram"] as const).flatMap((source) =>
      strings((body.seen as Record<string, unknown> | undefined)?.[source], MAX_URLS, 2000).map(
        (key) => [key, { url_key: key, source, seen_at: seenAt }] as const
      )
    )
  );
  if (seen.size) must(await db.from("scrape_seen_urls").upsert([...seen.values()]));

  return { queued };
}

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST") throw new HttpError(405, "method_not_allowed");
    const token = req.headers.get("x-scraper-token") ?? "";
    if (!(await sameSecret(token, env("SCRAPER_TOKEN")))) throw new HttpError(401, "bad_token");
    const body = await req.json().catch(() => null);
    if (body?.action === "unseen") {
      const keys = strings(body.keys, MAX_URLS, 2000);
      return json({ keys: must(await adminClient().rpc("unseen_scrape_urls", { p_keys: keys })) });
    }
    if (body?.action === "submit") return json(await submit(body));
    throw new HttpError(400, "invalid_action");
  } catch (error) {
    if (error instanceof HttpError) return json({ code: error.code }, error.status);
    console.error(error);
    return json({ code: "server_error" }, 500);
  }
});
