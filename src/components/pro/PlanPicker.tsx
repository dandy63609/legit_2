"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import {
  formatRupiah,
  PRO_OPEN,
  PRO_PLANS,
  proErrorText,
  startCheckout,
  type ProPlanId,
} from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

const PLAN_LABEL: Record<ProPlanId, BilingualText> = {
  monthly: { id: "1 bulan", en: "1 month" },
  yearly: { id: "12 bulan", en: "12 months" },
};

export function PlanPicker({ initialPlan }: { initialPlan: ProPlanId }) {
  const { locale, savedResult } = useApp();
  const isId = locale === "id";
  const [plan, setPlan] = useState<ProPlanId>(initialPlan);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<BilingualText | null>(null);

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await startCheckout(plan));
    } catch (e) {
      setError(proErrorText(e));
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">{isId ? "Pilih masa aktif" : "Choose a period"}</legend>
        {(Object.keys(PRO_PLANS) as ProPlanId[]).map((id) => {
          const { amount, months } = PRO_PLANS[id];
          return (
            <label
              key={id}
              className="flex cursor-pointer flex-col gap-1 rounded-2xl border border-light-outline-variant bg-light-surface p-5 transition-colors duration-120 has-checked:border-light-primary has-checked:bg-tunas-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-light-primary"
            >
              <span className="flex items-center justify-between text-label-lg text-light-on-surface">
                {PLAN_LABEL[id][locale]}
                <input
                  type="radio"
                  name="plan"
                  value={id}
                  checked={plan === id}
                  onChange={() => setPlan(id)}
                  className="h-4 w-4 accent-light-primary"
                />
              </span>
              <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {formatRupiah(amount)}
              </span>
              <span className="text-body-sm text-light-on-surface-variant">
                {months > 1
                  ? isId
                    ? `Setara ${formatRupiah(amount / months)} per bulan`
                    : `Works out to ${formatRupiah(amount / months)} a month`
                  : isId
                    ? "Cocok untuk mencoba dulu"
                    : "Good for trying it out"}
              </span>
            </label>
          );
        })}
      </fieldset>

      {!PRO_OPEN ? (
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-full border border-light-outline-variant bg-tunas-cream px-6 py-3 text-label-lg text-light-on-surface"
        >
          {isId ? "Segera hadir" : "Coming soon"}
        </button>
      ) : savedResult ? (
        <button
          type="button"
          onClick={pay}
          disabled={busy}
          className="inline-flex w-full items-center justify-center rounded-full bg-light-primary px-6 py-3 text-label-lg text-light-on-primary shadow-sm transition-[transform,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
        >
          {busy
            ? isId
              ? "Membuka pembayaran..."
              : "Opening payment..."
            : `${isId ? "Bayar" : "Pay"} ${formatRupiah(PRO_PLANS[plan].amount)}`}
        </button>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-body-sm text-light-on-surface-variant">
            {isId
              ? "Kurikulum dan chatbot disusun dari profesi yang cocok denganmu. Selesaikan 45 skenario dulu, gratis."
              : "The curriculum and chatbot are built on your matched profession. Finish the 45 scenarios first, for free."}
          </p>
          <Link
            href="/quiz"
            className="inline-flex w-full items-center justify-center rounded-full bg-light-primary px-6 py-3 text-label-lg text-light-on-primary shadow-sm transition-colors duration-120 hover:bg-light-primary-container"
          >
            {isId ? "Temukan Profesiku Dulu" : "Find My Match First"}
          </Link>
        </div>
      )}

      {error && (
        <p role="alert" className="text-body-sm text-red-700">
          {error[locale]}
        </p>
      )}
      <p className="text-body-sm text-light-on-surface-variant">
        {!PRO_OPEN
          ? isId
            ? "Pembayaran belum dibuka. Tes, laporan lengkap, dan direktori peluang tetap gratis."
            : "Payment isn't open yet. The test, full report, and opportunity directory stay free."
          : isId
            ? "Sekali bayar lewat Midtrans, tanpa perpanjangan otomatis. Beli lagi saat masih aktif akan menambah masa aktifmu."
            : "One payment through Midtrans, with no automatic renewal. Buying again while active adds to your time."}
      </p>
    </div>
  );
}
