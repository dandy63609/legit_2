import type { ListingFlag, ListingSource } from "../../supabase/functions/_shared/listing";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { clustersOf } from "@/data/trees";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { OpportunityCategory, TrackId, TreeId } from "@/types/legit";

export type { ListingFlag };

/** A find from the scraper that still needs an admin's decision. */
export interface QueuedListing {
  id: string;
  source: ListingSource;
  source_url: string;
  source_handle: string;
  title_id: string;
  title_en: string;
  summary_id: string;
  summary_en: string;
  organizer: string;
  category: OpportunityCategory;
  tree_ids: TreeId[];
  deadline: string | null;
  deadline_quote: string;
  registration_url: string | null;
  flags: ListingFlag[];
  similar_to: string | null;
}

export interface ScrapeRun {
  finished_at: string;
  status: "ok" | "partial" | "failed";
  counts: Partial<Record<ListingSource, { found: number; items: number }>> & { queued?: number };
  errors: string[];
}

export interface ReviewQueue {
  waiting: QueuedListing[];
  lastRun: ScrapeRun | null;
  /** Listings approved in the past 7 days, counted once in every cluster they belong to. */
  approvedThisWeek: Record<TrackId, number>;
}

const QUEUE_COLUMNS =
  "id, source, source_url, source_handle, title_id, title_en, summary_id, summary_en, organizer, category, tree_ids, deadline, deadline_quote, registration_url, flags, similar_to";

function client() {
  const sb = getSupabaseClient();
  if (!sb) throw new Error("not_configured");
  return sb;
}

export async function loadReviewQueue(today: string): Promise<ReviewQueue> {
  const sb = client();
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [waiting, runs, approved] = await Promise.all([
    sb
      .from("opportunity_candidates")
      .select(QUEUE_COLUMNS)
      .eq("status", "pending")
      .or(`deadline.gte.${today},deadline.is.null`)
      .order("deadline", { ascending: true, nullsFirst: false })
      .returns<QueuedListing[]>(),
    sb
      .from("scrape_runs")
      .select("finished_at, status, counts, errors")
      .order("finished_at", { ascending: false })
      .limit(1)
      .returns<ScrapeRun[]>(),
    sb
      .from("opportunity_candidates")
      .select("opportunities(parent_clusters)")
      .eq("status", "approved")
      .gte("reviewed_at", weekAgo)
      .returns<{ opportunities: { parent_clusters: TrackId[] } | null }[]>(),
  ]);
  if (waiting.error) throw waiting.error;
  if (runs.error) throw runs.error;
  if (approved.error) throw approved.error;

  const approvedThisWeek: Record<TrackId, number> = {
    advokat: 0,
    corporate: 0,
    notaris: 0,
    jaksa_hakim: 0,
    akademisi: 0,
  };
  for (const row of approved.data) {
    for (const cluster of row.opportunities?.parent_clusters ?? []) approvedThisWeek[cluster] += 1;
  }
  return { waiting: waiting.data, lastRun: runs.data[0] ?? null, approvedThisWeek };
}

export interface SearchState {
  id: number | null;
  running: boolean;
  failed: boolean;
}

/** Starts the opportunity search or asks how it is going. Failures carry the function's error code. */
export async function scraper(action: "start" | "status"): Promise<SearchState> {
  const { data, error } = await client().functions.invoke<SearchState>("start-scrape", { body: { action } });
  if (error instanceof FunctionsHttpError) {
    const details = await error.context.json().catch(() => null);
    throw new Error(details?.code ?? "server_error");
  }
  if (error || !data) throw error ?? new Error("server_error");
  return data;
}

export type ApprovedListing = Pick<
  QueuedListing,
  "title_id" | "title_en" | "summary_id" | "summary_en" | "organizer" | "category" | "tree_ids"
> & { deadline: string; registration_url: string };

export async function approveListing(id: string, listing: ApprovedListing): Promise<void> {
  const { error } = await client().rpc("approve_opportunity_candidate", {
    p_id: id,
    p_listing: { ...listing, parent_clusters: clustersOf(listing.tree_ids) },
  });
  if (error) throw error;
}

/** Rejects a find, or puts a rejected one back in the queue. */
export async function setRejected(id: string, rejected: boolean, adminId: string): Promise<void> {
  const { data, error } = await client()
    .from("opportunity_candidates")
    .update(
      rejected
        ? { status: "rejected", reviewed_at: new Date().toISOString(), reviewed_by: adminId }
        : { status: "pending", reviewed_at: null, reviewed_by: null }
    )
    .eq("id", id)
    .eq("status", rejected ? "pending" : "rejected")
    .select("id");
  if (error) throw error;
  if (!data.length) throw new Error("already_reviewed");
}
