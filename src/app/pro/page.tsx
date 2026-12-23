"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CurriculumPanel } from "@/components/pro/CurriculumPanel";
import { PlanPicker } from "@/components/pro/PlanPicker";
import { TunasChat } from "@/components/pro/TunasChat";
import { useApp } from "@/context/AppContext";
import { getOrderStatus, loadPro, proErrorText, type ProPlanId, type ProState } from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

const POLL_MS = 3000;
const MAX_POLLS = 20;

const PAYMENT_NOTICE: Record<"checking" | "paid" | "failed" | "waiting", BilingualText> = {
  checking: { id: "Mengecek pembayaranmu...", en: "Checking your payment..." },
  paid: {
    id: "Pembayaran diterima. Pohon Pro sudah aktif.",
    en: "Payment received. Pohon Pro is active.",
  },
  failed: {
    id: "Pembayaran tidak selesai. Kamu bisa mencoba lagi di bawah.",
    en: "The payment didn't go through. You can try again below.",
  },
  waiting: {
    id: "Pembayaranmu belum terkonfirmasi. Pro aktif otomatis setelah pembayaran masuk, lalu muat ulang halaman ini.",
    en: "Your payment isn't confirmed yet. Pro turns on once it arrives, then reload this page.",
  },
};

/** After Midtrans sends the student back, wait for its webhook to confirm the order. */
function usePaymentNotice(orderId: string | null, userId: string | undefined, onPaid: () => void) {
  const [notice, setNotice] = useState<keyof typeof PAYMENT_NOTICE>("checking");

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

  return orderId ? notice : null;
}

function ProPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { locale, hydrated, currentUser, isCloudMode } = useApp();
  const isId = locale === "id";
  const plan: ProPlanId = params.get("plan") === "yearly" ? "yearly" : "monthly";
  const userId = currentUser?.id;

  const [pro, setPro] = useState<ProState | null>(null);
  const [error, setError] = useState<BilingualText | null>(null);

  const refresh = useCallback(() => {
    if (!userId || !isCloudMode) return;
    loadPro(userId).then(setPro, (e) => setError(proErrorText(e)));
  }, [userId, isCloudMode]);

  useEffect(refresh, [refresh]);
  const notice = usePaymentNotice(params.get("order_id"), userId, refresh);

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace(`/auth?next=${encodeURIComponent(`/pro?plan=${plan}`)}`);
    }
  }, [hydrated, currentUser, router, plan]);

  const until =
    pro?.expiresAt &&
    new Intl.DateTimeFormat(isId ? "id-ID" : "en-US", { dateStyle: "long" }).format(
      new Date(pro.expiresAt)
    );

  let content: React.ReactNode;
  if (hydrated && currentUser && !isCloudMode) {
    content = (
      <p className="text-body-md text-light-on-surface-variant">
        {isId
          ? "Pohon Pro butuh koneksi Supabase. Isi .env.local dulu untuk mencobanya."
          : "Pohon Pro needs Supabase. Fill in .env.local to try it."}
      </p>
    );
  } else if (error) {
    content = (
      <p role="alert" className="text-body-md text-red-700">
        {error[locale]}
      </p>
    );
  } else if (!currentUser || !pro) {
    content = (
      <p className="text-body-md text-light-on-surface-variant">
        {isId ? "Memuat..." : "Loading..."}
      </p>
    );
  } else if (pro.active) {
    content = (
      <>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
          <CurriculumPanel userId={currentUser.id} initial={pro.curriculum} active />
          <div className="lg:sticky lg:top-24">
            <TunasChat userId={currentUser.id} />
          </div>
        </div>
        <details className="max-w-xl rounded-2xl border border-light-outline-variant bg-light-surface p-5">
          <summary className="cursor-pointer text-label-lg text-light-on-surface">
            {isId ? "Tambah masa aktif" : "Add more time"}
          </summary>
          <div className="pt-5">
            <PlanPicker initialPlan={plan} />
          </div>
        </details>
      </>
    );
  } else {
    content = (
      <>
        <div className="max-w-xl">
          <PlanPicker initialPlan={plan} />
        </div>
        {pro.curriculum && (
          <CurriculumPanel userId={currentUser.id} initial={pro.curriculum} active={false} />
        )}
      </>
    );
  }

  return (
    <div className="legit-route-enter flex min-h-screen flex-col bg-light-background">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 pb-16 pt-24 sm:px-6 md:pt-28">
        <div className="flex max-w-2xl flex-col gap-2">
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
            Pohon Pro
          </h1>
          <p className="text-body-md text-light-on-surface-variant text-pretty">
            {pro?.active
              ? isId
                ? `Aktif sampai ${until}.`
                : `Active until ${until}.`
              : isId
                ? "Kurikulum pribadi untuk profesi yang cocok denganmu, plus Tunas yang siap menjawab pertanyaanmu."
                : "A personal curriculum for your matched profession, plus Tunas to answer your questions."}
          </p>
        </div>
        {notice && isCloudMode && (
          <p
            role="status"
            className="rounded-2xl border border-light-outline-variant bg-tunas-cream px-5 py-4 text-body-sm text-light-on-surface"
          >
            {PAYMENT_NOTICE[notice][locale]}
          </p>
        )}
        {content}
        <Link
          href="/dashboard"
          className="self-start text-label-lg text-light-primary underline-offset-4 hover:underline"
        >
          {isId ? "Kembali ke dashboard" : "Back to dashboard"}
        </Link>
      </main>
      <Footer />
    </div>
  );
}

export default function ProPage() {
  return (
    <Suspense>
      <ProPageInner />
    </Suspense>
  );
}
