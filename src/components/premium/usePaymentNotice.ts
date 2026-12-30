import { useEffect, useState } from "react";
import { getOrderStatus } from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

const POLL_MS = 3000;
const MAX_POLLS = 20;

const NOTICE: Record<"checking" | "paid" | "failed" | "waiting", BilingualText> = {
  checking: { id: "Mengecek pembayaranmu...", en: "Checking your payment..." },
  paid: {
    id: "Pembayaran diterima. Premium sudah aktif.",
    en: "Payment received. Premium is active.",
  },
  failed: {
    id: "Pembayaran tidak selesai. Kamu bisa mencoba lagi di bawah.",
    en: "The payment didn't go through. You can try again below.",
  },
  waiting: {
    id: "Pembayaranmu belum terkonfirmasi. Premium aktif otomatis setelah pembayaran masuk, lalu muat ulang halaman ini.",
    en: "Your payment isn't confirmed yet. Premium turns on once it arrives, then reload this page.",
  },
};

/** After Midtrans sends the student back, waits for its webhook to confirm the order. */
export function usePaymentNotice(
  orderId: string | null,
  userId: string | undefined,
  onPaid: () => void
): BilingualText | null {
  const [notice, setNotice] = useState<keyof typeof NOTICE>("checking");

  useEffect(() => {
    if (!orderId || !userId) return;
    let timer: ReturnType<typeof setTimeout>;
    let active = true;
    const check = async (attempt: number) => {
      const status = await getOrderStatus(orderId).catch(() => null);
      if (!active) return;
      if (status === "paid") {
        setNotice("paid");
        onPaid();
      } else if (status === "failed") {
        setNotice("failed");
      } else if (attempt >= MAX_POLLS) {
        setNotice("waiting");
      } else {
        timer = setTimeout(() => void check(attempt + 1), POLL_MS);
      }
    };
    void check(1);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [orderId, userId, onPaid]);

  return orderId ? NOTICE[notice] : null;
}
