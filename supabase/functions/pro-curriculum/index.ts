import { HttpError, must, serveStudent } from "../_shared/http.ts";
import { askLlm } from "../_shared/llm.ts";
import { describeStudent, getTreeId, requirePro } from "../_shared/student.ts";

const DAY = 86_400_000;

const INSTRUCTIONS = `Kamu menyusun kurikulum belajar mandiri untuk mahasiswa hukum Indonesia berdasarkan profesi yang cocok dengannya.

Susun tepat 4 fase berurutan, dari dasar sampai siap magang, masing-masing tepat 4 langkah. Sesuaikan dengan semester mahasiswa.
- Setiap langkah adalah satu kegiatan konkret yang bisa selesai dalam 1-2 minggu dan menghasilkan sesuatu untuk portofolio.
- Gunakan jalur karier resmi yang diberikan. Jangan menambah syarat, biaya, tanggal, nomor pasal, nama lomba, atau tautan yang tidak diberikan.
- Bahasa Indonesia santai memakai "kamu"; versi Inggris setara, bukan terjemahan kaku.

Balas hanya JSON dengan bentuk ini:
{"phases":[{"title":{"id":"","en":""},"weeks":"1-4","steps":[{"title":{"id":"","en":""},"detail":{"id":"1-2 kalimat cara mengerjakannya","en":""},"output":{"id":"hasil portofolio singkat","en":""}}]}]}`;

type Text = { id: string; en: string };

function text(value: unknown): Text {
  const v = value as Partial<Text> | null;
  if (typeof v?.id !== "string" || typeof v.en !== "string" || !v.id || !v.en) {
    throw new Error("missing text");
  }
  return { id: v.id, en: v.en };
}

/** Reads the AI's JSON and keeps only the fields the website shows. */
function parsePhases(reply: string) {
  const raw = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1));
  if (!Array.isArray(raw.phases) || raw.phases.length !== 4) throw new Error("not 4 phases");
  return raw.phases.map((phase: Record<string, unknown>, p: number) => {
    if (!Array.isArray(phase.steps) || phase.steps.length < 3) throw new Error("too few steps");
    return {
      title: text(phase.title),
      weeks: String(phase.weeks ?? "").slice(0, 12),
      steps: phase.steps.slice(0, 5).map((step: Record<string, unknown>, s: number) => ({
        key: `${p + 1}.${s + 1}`,
        title: text(step.title),
        detail: text(step.detail),
        output: text(step.output),
      })),
    };
  });
}

serveStudent(async ({ db, user }) => {
  await requirePro(db, user.id);
  const treeId = await getTreeId(db, user.id);

  const current = must(
    await db
      .from("pro_curricula")
      .select("tree_id, phases, completed, generated_at")
      .eq("user_id", user.id)
      .maybeSingle()
  );
  if (current?.tree_id === treeId) return current;
  // A new match earns a new curriculum, at most once a day
  if (current && Date.now() - new Date(current.generated_at).getTime() < DAY) {
    throw new HttpError(429, "try_tomorrow");
  }

  const reply = await askLlm(
    [
      { role: "system", content: INSTRUCTIONS },
      { role: "user", content: await describeStudent(db, user.id, treeId) },
    ],
    16_000
  );
  let phases;
  try {
    phases = parsePhases(reply);
  } catch (error) {
    console.error("Unusable curriculum from AI:", error, reply.slice(0, 500));
    throw new HttpError(502, "ai_unavailable");
  }

  return must(
    await db
      .from("pro_curricula")
      .upsert({
        user_id: user.id,
        tree_id: treeId,
        phases,
        completed: [],
        generated_at: new Date().toISOString(),
      })
      .select("tree_id, phases, completed, generated_at")
      .single()
  );
});
