"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PremiumReport } from "@/components/premium/PremiumReport";
import { PremiumTest } from "@/components/premium/PremiumTest";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import { PREMIUM_REVIEWED } from "@/data/premium/shared";
import { TREE_MAP } from "@/data/trees";
import {
  finishPremium,
  loadPremium,
  premiumTrees,
  savePremiumDraft,
  type PremiumState,
} from "@/lib/premium";
import { PRO_OPEN, proErrorText } from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

const PRIMARY =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-white transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98]";
const SECONDARY =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-white px-5 py-3 text-sm font-medium text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container";

/** A page with one message and one thing to do. */
function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-10 text-center">
      <img src="/images/tunas-reading.png" alt="" className="h-24 w-24 object-contain" />
      <h1 className="font-display text-[32px] font-semibold leading-tight text-balance text-light-on-surface">{title}</h1>
      <p className="text-base leading-relaxed text-light-on-surface-variant">{text}</p>
      {children}
    </div>
  );
}

export default function PremiumPage() {
  const router = useRouter();
  const { locale, hydrated, currentUser, savedResult, isCloudMode } = useApp();
  const isId = locale === "id";

  const [state, setState] = useState<PremiumState | null>(null);
  const [error, setError] = useState<BilingualText | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (hydrated && !currentUser) router.replace("/auth?next=/premium");
  }, [hydrated, currentUser, router]);

  useEffect(() => {
    if (!currentUser || !isCloudMode) return;
    let active = true;
    loadPremium(currentUser).then(
      (loaded) => active && setState(loaded),
      (e) => active && setError(proErrorText(e))
    );
    return () => {
      active = false;
    };
  }, [currentUser, isCloudMode]);

  const trees = useMemo(() => (savedResult ? premiumTrees(savedResult) : []), [savedResult]);
  const result = state?.result ?? null;

  if (testing && currentUser && state) {
    return (
      <PremiumTest
        trees={trees}
        initialAnswers={state.answers}
        locale={locale}
        onSave={(answers) => {
          setState((s) => s && { ...s, answers });
          return savePremiumDraft(currentUser.id, answers, result?.completed_at ?? null);
        }}
        onFinish={async (answers) => {
          try {
            const saved = await finishPremium(currentUser.id, trees, answers);
            setState((s) => s && { ...s, answers: {}, result: saved });
            setTesting(false);
            window.scrollTo({ top: 0, behavior: "instant" });
            return null;
          } catch (e) {
            return proErrorText(e);
          }
        }}
        onExit={() => setTesting(false)}
      />
    );
  }

  const started = state ? Object.keys(state.answers).length > 0 : false;
  const names = (ids: typeof trees) => ids.map((id) => TREE_MAP[id].profession[locale]).join(", ");
  const start = (label: string, className: string) => (
    <button type="button" onClick={() => setTesting(true)} className={className}>
      {label}
      <Icon name="arrow_forward" size={16} />
    </button>
  );
  const continueLabel = isId ? "Lanjutkan tes" : "Continue the test";

  let content: React.ReactNode;
  if (hydrated && currentUser && !isCloudMode) {
    content = (
      <Message
        title={isId ? "Tes Premium butuh koneksi" : "The Premium test needs a connection"}
        text={isId ? "Isi .env.local dengan data Supabase untuk mencobanya." : "Fill in .env.local with your Supabase details to try it."}
      />
    );
  } else if (error) {
    content = (
      <p role="alert" className="py-20 text-center text-base text-red-700">
        {error[locale]}
      </p>
    );
  } else if (!state) {
    content = (
      <p className="py-20 text-center text-base text-light-on-surface-variant">{isId ? "Memuat..." : "Loading..."}</p>
    );
  } else if (result) {
    const outdated = trees.length === 3 && [...trees].sort().join() !== [...result.tree_ids].sort().join();
    content = (
      <>
        {outdated && (
          <p className="mb-6 rounded-2xl bg-light-tertiary-container p-4 text-sm leading-relaxed text-light-on-tertiary-container">
            {isId
              ? `Hasil ini berdasarkan tiga profesi dari tes gratismu sebelumnya: ${names(result.tree_ids)}. Sekarang tiga profesi teratasmu berbeda, jadi kamu bisa mengulang tes Premium.`
              : `This result is based on the three professions from your earlier free test: ${names(result.tree_ids)}. Your top three are different now, so you may want to retake the Premium test.`}
          </p>
        )}
        <PremiumReport saved={result} locale={locale} />
        <div className="mt-12 flex flex-wrap items-center gap-3">
          {state.allowed && savedResult && start(started ? continueLabel : isId ? "Ulangi tes Premium" : "Retake the Premium test", SECONDARY)}
          <Link href="/result" className={SECONDARY}>
            {isId ? "Lihat hasil tes gratis" : "See the free test result"}
          </Link>
        </div>
        {state.allowed && savedResult && (
          <p className="mt-3 text-sm text-light-on-surface-variant">
            {isId ? "Hasil ini tetap ada sampai tes ulangmu selesai." : "This result stays until you finish the retake."}
          </p>
        )}
      </>
    );
  } else if (!state.allowed) {
    content = (
      <Message
        title={isId ? "Tes ini bagian dari Premium" : "This test is part of Premium"}
        text={
          isId
            ? "57 pertanyaan langsung tentang pekerjaannya, untuk membantumu memilih satu dari tiga profesi yang dekat denganmu."
            : "57 direct questions about the work itself, to help you choose one of the three professions close to you."
        }
      >
        {PRO_OPEN ? (
          <Link href="/pro" className={PRIMARY}>
            {isId ? "Lihat Premium" : "See Premium"}
          </Link>
        ) : (
          <>
            <span className="rounded-full bg-tunas-cream px-5 py-2.5 text-sm font-semibold text-light-tertiary">
              {isId ? "Segera hadir" : "Coming soon"}
            </span>
            <Link href="/result" className={SECONDARY}>
              {isId ? "Lihat hasil tes gratis" : "See the free test result"}
            </Link>
          </>
        )}
      </Message>
    );
  } else if (!savedResult) {
    content = (
      <Message
        title={isId ? "Selesaikan tes gratis dulu" : "Finish the free test first"}
        text={
          isId
            ? "Tes Premium membandingkan tiga profesi dari hasil tes gratismu. Tes gratis berisi 45 skenario, sekitar 12 menit."
            : "The Premium test compares the three professions from your free result. The free test has 45 scenarios and takes about 12 minutes."
        }
      >
        <Link href="/quiz" className={PRIMARY}>
          {isId ? "Mulai tes gratis" : "Start the free test"}
        </Link>
      </Message>
    );
  } else {
    content = (
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-light-primary">{isId ? "Tes Premium" : "Premium test"}</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight text-balance text-light-on-surface md:text-[44px]">
            {isId ? "Dari tiga profesi ke satu" : "From three professions to one"}
          </h1>
          <p className="text-base leading-relaxed text-light-on-surface-variant">
            {isId
              ? "Pertanyaannya langsung tentang pekerjaannya: apa yang ingin kamu kerjakan, apa yang penting buatmu, dan apakah kamu siap dengan sisi beratnya."
              : "The questions are about the work itself: what you want to do, what matters to you, and whether you can live with the hard side."}
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {trees.map((id) => (
            <li
              key={id}
              className="flex items-center gap-3 rounded-2xl border border-light-outline-variant bg-white p-3 text-sm font-semibold leading-snug text-light-on-surface sm:flex-col sm:p-4 sm:text-center"
            >
              <img
                src={`/images/tree_${id}-wheel.webp`}
                alt=""
                className="h-14 w-14 shrink-0 rounded-full bg-tunas-cream object-cover sm:h-20 sm:w-20"
              />
              {TREE_MAP[id].profession[locale]}
            </li>
          ))}
        </ul>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed text-light-on-surface">
          <li>
            {isId
              ? "43 pertanyaan untuk membandingkan ketiganya"
              : "43 questions to compare the three"}
          </li>
          <li>
            {isId
              ? "14 pertanyaan untuk menemukan spesialisasi dan melihat kesiapanmu"
              : "14 questions to find your specialization and see how ready you are"}
          </li>
          <li>{isId ? "Jawabanmu tersimpan, jadi kamu bisa berhenti kapan saja" : "Your answers are saved, so you can stop at any time"}</li>
        </ul>
        <div>{start(started ? continueLabel : isId ? "Mulai tes" : "Start the test", PRIMARY)}</div>
      </div>
    );
  }

  return (
    <div className="legit-route-enter flex min-h-screen flex-col bg-light-surface-container-low">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-20 pt-28 sm:px-6">
        {state?.allowed && !PREMIUM_REVIEWED && (
          <p className="mb-6 rounded-2xl border border-light-outline-variant bg-white p-4 text-sm leading-relaxed text-light-on-surface-variant">
            <span className="font-semibold text-light-on-surface">{isId ? "Versi draf. " : "Draft version. "}</span>
            {isId
              ? "Pertanyaan dan penilaiannya belum diperiksa oleh praktisi hukum."
              : "The questions and scoring have not been reviewed by legal practitioners yet."}
          </p>
        )}
        {content}
      </main>
      <Footer />
    </div>
  );
}
