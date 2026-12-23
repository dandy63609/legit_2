import { HttpError, must, serveStudent } from "../_shared/http.ts";
import { askLlm, type LlmMessage } from "../_shared/llm.ts";
import { DAILY_QUESTION_LIMIT, MAX_QUESTION_LENGTH } from "../_shared/plans.ts";
import { describeStudent, getTreeId, requirePro } from "../_shared/student.ts";

const HISTORY_LENGTH = 12;

const INSTRUCTIONS = `Kamu Tunas, pendamping karier hukum di Legit untuk mahasiswa hukum Indonesia. Kamu adalah AI; katakan begitu bila ditanya.

- Bantu soal karier hukum, belajar di fakultas hukum, magang, lomba, portofolio, dan kurikulum mahasiswa. Untuk topik lain, arahkan kembali dengan ramah.
- Jawab dalam bahasa yang dipakai mahasiswa. Hangat, jelas, dan ringkas: biasanya di bawah 150 kata, teks biasa tanpa Markdown.
- Hasil tes Legit adalah alat refleksi minat, bukan penentu nasib atau diagnosis. Jangan menjanjikan kelulusan atau pekerjaan.
- Jangan mengarang nomor pasal, syarat, biaya, tanggal, atau tautan. Bila tidak yakin, katakan dan sarankan sumber resmi seperti organisasi advokat, instansi terkait, atau kampus.
- Jangan memberi nasihat hukum untuk kasus nyata. Sarankan LBH kampus atau advokat.
- Bila mahasiswa tampak sangat tertekan atau tidak aman, dahulukan itu: tanggapi dengan peduli dan ajak menghubungi orang tepercaya, layanan konseling kampus, atau layanan darurat setempat.`;

serveStudent(async ({ db, user, body }) => {
  const question = typeof body.message === "string" ? body.message.trim() : "";
  if (!question || question.length > MAX_QUESTION_LENGTH) {
    throw new HttpError(400, "invalid_message");
  }
  await requirePro(db, user.id);
  const treeId = await getTreeId(db, user.id);
  const student = await describeStudent(db, user.id, treeId);

  const questionId = must(
    await db.rpc("add_pro_question", {
      p_user_id: user.id,
      p_content: question,
      p_daily_limit: DAILY_QUESTION_LIMIT,
    })
  );
  if (questionId === null) throw new HttpError(429, "daily_limit");

  try {
    const history: LlmMessage[] = must(
      await db
        .from("pro_chat_messages")
        .select("role, content")
        .eq("user_id", user.id)
        .lte("id", questionId)
        .order("id", { ascending: false })
        .limit(HISTORY_LENGTH)
    )!.reverse();
    // Some providers require the conversation to open with the user
    while (history[0]?.role === "assistant") history.shift();

    const reply = await askLlm(
      [
        { role: "system", content: `${INSTRUCTIONS}\n\nTentang mahasiswa ini:\n${student}` },
        ...history,
      ],
      4_000
    );
    must(
      await db
        .from("pro_chat_messages")
        .insert({ user_id: user.id, role: "assistant", content: reply })
    );
    return { reply };
  } catch (error) {
    // A question that got no answer shouldn't use up quota
    await db.from("pro_chat_messages").delete().eq("id", questionId);
    throw error;
  }
});
