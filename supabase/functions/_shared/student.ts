import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { HttpError, must } from "./http.ts";

export async function getTreeId(db: SupabaseClient, userId: string): Promise<string> {
  const row = must(
    await db.from("quiz_results").select("primary_tree_id").eq("user_id", userId).maybeSingle()
  );
  if (!row) throw new HttpError(409, "no_result");
  return row.primary_tree_id;
}

export async function requirePro(db: SupabaseClient, userId: string): Promise<void> {
  const row = must(
    await db.from("pro_access").select("expires_at").eq("user_id", userId).maybeSingle()
  );
  if (!row || new Date(row.expires_at) <= new Date()) throw new HttpError(403, "not_pro");
}
