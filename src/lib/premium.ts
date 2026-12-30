import {
  BRANCHES,
  choosingKeys,
  TASKS,
  type PremiumAnswers,
  type PremiumResult,
} from "../../supabase/functions/_shared/premiumScoring";
import { safeReadJson, safeRemoveItem, safeWriteJson } from "@/lib/draftStorage";
import { invoke } from "@/lib/pro";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { QuizResult, StudentUser, TreeId } from "@/types/legit";

interface Draft {
  answers: PremiumAnswers;
  /** completed_at of the result this retake will replace, or null for a first test. */
  replaces: string | null;
  updated_at: string;
}

export interface SavedPremiumResult {
  tree_ids: TreeId[];
  answers: PremiumAnswers;
  result: PremiumResult & { treeId: TreeId };
  completed_at: string;
}

const draftKey = (userId: string) => `legit.v1.premiumDraft.${userId}`;

const time = (value?: string | null) => (value ? Date.parse(value) : 0);

function client() {
  const sb = getSupabaseClient();
  if (!sb) throw new Error("not_configured");
  return sb;
}

/** When the student's Premium ends or ended, or null if they never had it. */
async function loadExpiry(userId: string): Promise<string | null> {
  const { data, error } = await client()
    .from("pro_access")
    .select("expires_at")
    .eq("user_id", userId)
    .maybeSingle<{ expires_at: string }>();
  // Until payments are set up, the table doesn't exist and nobody has Premium
  if (error && error.code !== "PGRST205") throw error;
  return data?.expires_at ?? null;
}

export async function loadPremium(user: StudentUser) {
  const sb = client();
  const [expiresAt, draft, result] = await Promise.all([
    loadExpiry(user.id),
    sb.from("premium_drafts").select("answers, replaces, updated_at").eq("user_id", user.id).maybeSingle<Draft>(),
    sb
      .from("premium_results")
      .select("tree_ids, answers, result, completed_at")
      .eq("user_id", user.id)
      .maybeSingle<SavedPremiumResult>(),
  ]);
  if (draft.error) throw draft.error;
  if (result.error) throw result.error;
  const local = safeReadJson<Draft | null>(draftKey(user.id), null);
  // The newest wins: this device may have been offline, or the student may have switched devices.
  // A draft that doesn't build on the current result was already handed in from another device.
  const current = time(result.data?.completed_at);
  const latest = [draft.data, local]
    .filter((d): d is Draft => Boolean(d?.answers))
    .filter((d) => time(d.replaces) === current)
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))[0];
  const active = expiresAt !== null && new Date(expiresAt) > new Date();
  return {
    expiresAt,
    active,
    /** Admins can take the test without Premium, to review it. */
    allowed: active || user.role === "admin",
    answers: latest?.answers ?? {},
    result: result.data,
  };
}

export type PremiumState = Awaited<ReturnType<typeof loadPremium>>;

/** Cloud saves run one after another, so an older one can't overwrite a newer one. */
let saving: Promise<boolean> = Promise.resolve(true);

/** Saves on this device at once. Resolves to whether the account has it too. */
export function savePremiumDraft(
  userId: string,
  answers: PremiumAnswers,
  replaces: string | null
): Promise<boolean> {
  const draft: Draft = { answers, replaces, updated_at: new Date().toISOString() };
  safeWriteJson(draftKey(userId), draft);
  saving = saving.then(async () => {
    try {
      const { error } = await client().from("premium_drafts").upsert({ user_id: userId, ...draft });
      return !error;
    } catch {
      return false;
    }
  });
  return saving;
}

export async function finishPremium(userId: string, trees: TreeId[], answers: PremiumAnswers) {
  await saving;
  const saved = await invoke<SavedPremiumResult>("premium-result", { trees, answers });
  safeRemoveItem(draftKey(userId));
  return saved;
}

/** The free test's top three, closest first. */
export const premiumTrees = (free: QuizResult): TreeId[] =>
  free.ranking.slice(0, 3).map((entry) => entry.treeId);

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  // Mix the last characters into every bit, or keys that differ by one digit sort in order
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Shuffles by name, so the order looks random but never changes between visits. */
const shuffled = <T>(items: T[], name: (item: T) => string): T[] =>
  [...items].sort((a, b) => hash(name(a)) - hash(name(b)));

export interface TaskItem {
  tree: TreeId;
  index: number;
  key: string;
}

/** All 24 tasks, mixed: every three in a row hold one from each profession. */
export function mixedTasks(trees: readonly TreeId[]): TaskItem[] {
  const perTree = trees.map((tree) =>
    shuffled(
      Array.from({ length: TASKS }, (_, index) => ({ tree, index, key: `T-${tree}-${index}` })),
      (item) => item.key
    )
  );
  return Array.from({ length: TASKS }, (_, round) =>
    shuffled(
      perTree.map((list) => list[round]),
      (item) => `${round}:${item.key}`
    )
  ).flat();
}

/** The order in which a question shows its four branches. */
export const branchOrder = (questionKey: string): number[] =>
  shuffled(
    Array.from({ length: BRANCHES }, (_, i) => i),
    (branch) => `${questionKey}:${branch}`
  );

export const isChosen = (trees: readonly string[], answers: PremiumAnswers) =>
  choosingKeys(trees).every((key) => answers[key] !== undefined);
