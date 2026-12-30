import { FunctionsHttpError } from "@supabase/supabase-js";
import type { ProPlanId } from "../../supabase/functions/_shared/plans";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { BilingualText, TreeId } from "@/types/legit";

export {
  DAILY_QUESTION_LIMIT,
  MAX_QUESTION_LENGTH,
  PRO_PLANS,
} from "../../supabase/functions/_shared/plans";
export type { ProPlanId };

/** Set to true once the Midtrans keys are live: until then Pohon Pro shows as "Segera hadir". */
export const PRO_OPEN: boolean = false;

export interface CurriculumStep {
  key: string;
  title: BilingualText;
  detail: BilingualText;
  output: BilingualText;
}

export interface Curriculum {
  tree_id: TreeId;
  phases: { title: BilingualText; weeks: string; steps: CurriculumStep[] }[];
  completed: string[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const ERROR_TEXT: Record<string, BilingualText> = {
  signed_out: {
    id: "Sesimu sudah berakhir. Masuk lagi, lalu coba ulang.",
    en: "Your session has ended. Sign in and try again.",
  },
  no_result: {
    id: "Selesaikan dulu 45 skenario supaya profesimu ketemu.",
    en: "Finish the 45 scenarios first so we can find your match.",
  },
  not_pro: {
    id: "Masa aktif Pohon Pro kamu sudah habis.",
    en: "Your Pohon Pro access has ended.",
  },
  not_configured: {
    id: "Layanan ini belum aktif. Coba lagi nanti.",
    en: "This service isn't available yet. Please try again later.",
  },
  trees_changed: {
    id: "Hasil tes gratismu sudah berubah. Muat ulang halaman ini untuk melanjutkan dengan tiga profesi yang baru.",
    en: "Your free test result has changed. Reload this page to continue with the new three professions.",
  },
  incomplete: {
    id: "Masih ada pertanyaan yang belum terjawab. Muat ulang halaman ini, lalu lengkapi.",
    en: "Some questions are still unanswered. Reload this page and complete them.",
  },
  payment_unavailable: {
    id: "Halaman pembayaran belum bisa dibuka. Kamu belum ditagih. Coba lagi sebentar.",
    en: "The payment page couldn't be opened. You haven't been charged. Try again shortly.",
  },
  ai_unavailable: {
    id: "Tunas sedang tidak bisa menjawab. Coba lagi sebentar.",
    en: "Tunas can't answer right now. Try again shortly.",
  },
  try_tomorrow: {
    id: "Kurikulum baru bisa dibuat sekali sehari. Coba lagi besok.",
    en: "A new curriculum can be made once a day. Try again tomorrow.",
  },
  daily_limit: {
    id: "Kuota pertanyaan hari ini sudah habis. Lanjut lagi besok, ya.",
    en: "You've used today's questions. Come back tomorrow.",
  },
};

const UNKNOWN_ERROR: BilingualText = {
  id: "Ada gangguan koneksi. Coba lagi.",
  en: "Something went wrong with the connection. Try again.",
};

export const proErrorText = (error: unknown): BilingualText =>
  (error instanceof Error && ERROR_TEXT[error.message]) || UNKNOWN_ERROR;

function client() {
  const sb = getSupabaseClient();
  if (!sb) throw new Error("not_configured");
  return sb;
}

/** Calls an Edge Function; failures carry the function's error code as their message. */
export async function invoke<T>(name: string, body: object): Promise<T> {
  const { data, error } = await client().functions.invoke<T>(name, { body });
  if (error instanceof FunctionsHttpError) {
    const details = await error.context.json().catch(() => null);
    throw new Error(details?.code ?? "server_error");
  }
  if (error || !data) throw error ?? new Error("server_error");
  return data;
}

export async function loadPro(userId: string) {
  const sb = client();
  const [access, curriculum] = await Promise.all([
    sb
      .from("pro_access")
      .select("expires_at")
      .eq("user_id", userId)
      .maybeSingle<{ expires_at: string }>(),
    sb
      .from("pro_curricula")
      .select("tree_id, phases, completed")
      .eq("user_id", userId)
      .maybeSingle<Curriculum>(),
  ]);
  if (access.error) throw access.error;
  if (curriculum.error) throw curriculum.error;
  const expiresAt = access.data?.expires_at ?? null;
  return {
    expiresAt,
    active: expiresAt !== null && new Date(expiresAt) > new Date(),
    curriculum: curriculum.data,
  };
}

export type ProState = Awaited<ReturnType<typeof loadPro>>;

export async function getOrderStatus(orderId: string): Promise<string | null> {
  const { data } = await client()
    .from("pro_orders")
    .select("status")
    .eq("id", orderId)
    .maybeSingle<{ status: string }>();
  return data?.status ?? null;
}

/** Creates the order and returns Midtrans' payment page address. */
export const startCheckout = (plan: ProPlanId) =>
  invoke<{ url: string }>("create-checkout", { plan }).then((r) => r.url);

export const createCurriculum = () => invoke<Curriculum>("pro-curriculum", {});

export async function saveCompleted(userId: string, completed: string[]) {
  const { error } = await client()
    .from("pro_curricula")
    .update({ completed })
    .eq("user_id", userId);
  if (error) throw error;
}

export async function loadChat(userId: string): Promise<ChatMessage[]> {
  const { data, error } = await client()
    .from("pro_chat_messages")
    .select("role, content")
    .eq("user_id", userId)
    .order("id", { ascending: false })
    .limit(40)
    .returns<ChatMessage[]>();
  if (error) throw error;
  return data.reverse();
}

export const askTunas = (message: string) =>
  invoke<{ reply: string }>("pro-chat", { message }).then((r) => r.reply);

export const formatRupiah = (amount: number) =>
  `Rp ${amount.toLocaleString("id-ID")}`;
