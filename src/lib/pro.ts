import { FunctionsHttpError } from "@supabase/supabase-js";
import type { ProPlanId } from "../../supabase/functions/_shared/plans";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { BilingualText } from "@/types/legit";

export { PRO_PLANS } from "../../supabase/functions/_shared/plans";
export type { ProPlanId };

/**
 * Whether Premium can be bought; until then it shows as "Segera hadir". Turn on only when everything
 * in PREMIUM_FEATURES works and the launch checks in prd-paid-tiers are done.
 * "Pro" was Premium's working name and lives on in the code and in the pro_* tables.
 */
export const PRO_OPEN: boolean = false;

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
    id: "Kamu tidak punya Premium yang aktif.",
    en: "You don't have active Premium.",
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

export const formatRupiah = (amount: number) =>
  `Rp ${amount.toLocaleString("id-ID")}`;
