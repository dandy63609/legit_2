import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { CAREER_TREES } from "./careerTrees.ts";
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

/** What the AI may rely on about this student: their match and Legit's own profile of it. */
export async function describeStudent(
  db: SupabaseClient,
  userId: string,
  treeId: string
): Promise<string> {
  const tree = CAREER_TREES[treeId];
  if (!tree) throw new HttpError(409, "no_result");
  const profile = must(
    await db.from("profiles").select("semester").eq("id", userId).maybeSingle()
  );
  return [
    `Profesi yang paling cocok: ${tree.profession} (${tree.role})`,
    `Semester: ${String(profile?.semester ?? "").slice(0, 20) || "tidak diketahui"}`,
    `Kekuatan: ${tree.strengths.join("; ")}`,
    `Perlu diwaspadai: ${tree.watchOuts.join("; ")}`,
    `Saran kampus dari Legit: ${tree.careTips.join("; ")}`,
    `Jalur karier resmi dari Legit: ${tree.careerPath.join(" -> ")}`,
  ].join("\n");
}
