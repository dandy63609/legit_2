import { env, HttpError, must, serveStudent } from "../_shared/http.ts";

const WORKFLOW =
  "https://api.github.com/repos/dandy63609/legit_2/actions/workflows/scrape-opportunities.yml";

/** GITHUB_ACTIONS_TOKEN can start and read this repository's workflows, nothing else. */
async function github(path: string, body?: object): Promise<Response> {
  const res = await fetch(WORKFLOW + path, {
    method: body ? "POST" : "GET",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env("GITHUB_ACTIONS_TOKEN").trim()}`,
      "User-Agent": "legit-admin",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (res.ok) return res;
  console.error(`GitHub ${res.status}: ${(await res.text()).slice(0, 300)}`);
  // GitHub answers 404 when a token lacks access to the repository
  throw [401, 403, 404].includes(res.status)
    ? new HttpError(503, "github_token_refused")
    : new HttpError(502, "github_unavailable");
}

async function latestRun() {
  const { workflow_runs: runs } = await (await github("/runs?per_page=1")).json();
  const run = runs?.[0];
  return {
    id: (run?.id as number | undefined) ?? null,
    running: Boolean(run) && run.status !== "completed",
    failed: run?.status === "completed" && run.conclusion !== "success",
  };
}

/** Lets an admin start the opportunity search, or see whether one is running. */
serveStudent(async ({ db, user, body }) => {
  const profile = must(await db.from("profiles").select("role").eq("id", user.id).maybeSingle());
  if (profile?.role !== "admin") throw new HttpError(403, "admin_only");

  const latest = await latestRun();
  if (body.action === "status") return latest;
  if (body.action !== "start") throw new HttpError(400, "invalid_action");
  if (latest.running) throw new HttpError(409, "already_running");
  await github("/dispatches", { ref: "main", inputs: { dry: "false" } });
  return { ...latest, running: true, failed: false };
});
