import { CAREER_TREES } from "../_shared/careerTrees.ts";
import { HttpError, must, serveStudent } from "../_shared/http.ts";
import { PREMIUM_SCORING_VERSION, scorePremium } from "../_shared/premiumScoring.ts";
import { requirePro } from "../_shared/student.ts";

/** Calculates and saves a finished Premium test. Admins can take it without Premium, to review it. */
serveStudent(async ({ db, user, body }) => {
  const profile = must(await db.from("profiles").select("role").eq("id", user.id).maybeSingle());
  if (profile?.role !== "admin") await requirePro(db, user.id);

  const free = must(
    await db.from("quiz_results").select("ranking").eq("user_id", user.id).maybeSingle()
  );
  const ranking: { treeId?: unknown }[] = Array.isArray(free?.ranking) ? free.ranking : [];
  const trees = ranking.slice(0, 3).map((entry) => String(entry?.treeId));
  if (new Set(trees).size !== 3 || !trees.every((id) => Object.hasOwn(CAREER_TREES, id))) {
    throw new HttpError(409, "no_result");
  }
  // The free test was retaken elsewhere: these answers are about other professions
  if (!Array.isArray(body.trees) || body.trees.join() !== trees.join()) {
    throw new HttpError(409, "trees_changed");
  }

  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  const scored = scorePremium(trees, answers as Record<string, unknown>);
  if (!scored) throw new HttpError(400, "incomplete");

  const saved = must(
    await db
      .from("premium_results")
      .upsert({
        user_id: user.id,
        tree_id: scored.result.treeId,
        tree_ids: trees,
        answers: scored.answers,
        result: scored.result,
        scoring_version: PREMIUM_SCORING_VERSION,
        completed_at: new Date().toISOString(),
      })
      .select("tree_ids, answers, result, completed_at")
      .single()
  );
  must(await db.from("premium_drafts").delete().eq("user_id", user.id));
  return saved;
});
