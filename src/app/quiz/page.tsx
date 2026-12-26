"use client";

import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Navbar } from "@/components/layout/Navbar";
import { EdgeLight } from "@/components/motion/EdgeLight";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { SeasonTree } from "@/components/quiz/SeasonTree";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import {
  NARRATIVE_EVENTS,
  SEASON_BREAKS,
  SEASON_LABELS,
} from "@/data/questions";
import { EASE_UI } from "@/lib/motion";
import type { ChoiceLetter } from "@/types/legit";

type QuizPhase = "intro" | "question" | "season_break" | "submitting";

function getGrowthStage(answeredCount: number, locale: "id" | "en") {
  if (answeredCount < 10) {
    return {
      label: locale === "id" ? "Tahap Benih" : "Seed Stage",
      icon: "spa" as const,
    };
  }
  if (answeredCount < 22) {
    return {
      label: locale === "id" ? "Tahap Tunas" : "Sprout Stage",
      icon: "eco" as const,
    };
  }
  if (answeredCount < 35) {
    return {
      label: locale === "id" ? "Tahap Batang" : "Trunk Stage",
      icon: "park" as const,
    };
  }
  return {
    label: locale === "id" ? "Tahap Tajuk" : "Canopy Stage",
    icon: "forest" as const,
  };
}

// Braces matter: newer browsers return a promise from scrollTo, and effects may not
const toTop = () => {
  window.scrollTo({ top: 0, behavior: "instant" });
};

/** "15/45", rolling up from the season before. */
function EventCount({ season, locale }: { season: 1 | 2; locale: "id" | "en" }) {
  const [count, setCount] = useState((season - 1) * 15);
  useEffect(() => {
    const timer = window.setTimeout(() => setCount(season * 15), 300);
    return () => window.clearTimeout(timer);
  }, [season]);
  return (
    <p className="mt-2 flex flex-col items-center">
      <span
        className="font-mono text-[40px] font-semibold leading-tight text-light-primary tabular-nums"
        style={{ "--roll": "900ms" } as React.CSSProperties}
      >
        <RollingNumber text={String(count).padStart(2, "0")} />
        <span className="text-light-outline">/45</span>
      </span>
      <span className="text-sm text-light-on-surface-variant">
        {locale === "id" ? "peristiwa selesai" : "events completed"}
      </span>
    </p>
  );
}

function QuizPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldAutoResume = searchParams.get("resume") === "1";
  const {
    hydrated,
    locale,
    currentUser,
    quizDraft,
    savedResult,
    updateQuizDraft,
    resetQuizDraft,
    completeAssessment,
  } = useApp();
  const isId = locale === "id";

  const [phase, setPhase] = useState<QuizPhase>("intro");
  const [answers, setAnswers] = useState<Record<number, ChoiceLetter>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [breakSeason, setBreakSeason] = useState<2 | 3>(2);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const advanceTimerRef = useRef<number | null>(null);
  const autoResumedRef = useRef(false);

  // When arriving from Dashboard "Lanjutkan Kuesioner" (?resume=1), jump straight to where this user left off
  useEffect(() => {
    if (!shouldAutoResume || !hydrated || !currentUser || autoResumedRef.current) {
      return;
    }
    autoResumedRef.current = true;
    const timer = window.setTimeout(() => {
      if (quizDraft && Object.keys(quizDraft.answers).length > 0) {
        setAnswers(quizDraft.answers);
        // Resume at saved position (or first unanswered event if saved position is already answered)
        let targetPos = Math.min(
          Math.max(quizDraft.position, 0),
          NARRATIVE_EVENTS.length - 1
        );
        if (quizDraft.answers[targetPos]) {
          for (let i = 0; i < NARRATIVE_EVENTS.length; i += 1) {
            if (!quizDraft.answers[i]) {
              targetPos = i;
              break;
            }
          }
        }
        setCurrentIndex(targetPos);
        setDirection(1);
        setPhase("question");
      } else {
        setAnswers({});
        setCurrentIndex(0);
        setDirection(1);
        setPhase("question");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [shouldAutoResume, hydrated, currentUser, quizDraft]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const draftAnsweredCount = useMemo(
    () => (quizDraft ? Object.keys(quizDraft.answers).length : 0),
    [quizDraft]
  );

  // Every phase opens at its top. (Between questions, the card switch below does this.)
  useLayoutEffect(toTop, [phase]);

  const answeredCount = Object.keys(answers).length;
  const activeEvent = NARRATIVE_EVENTS[currentIndex];
  const growthStage = getGrowthStage(answeredCount, locale);

  // Per-season progress fractions (0..1) for composite scaleX bars
  const seasonProgress = useMemo(() => {
    const countRange = (start: number, end: number) => {
      let count = 0;
      for (let i = start; i <= end; i += 1) {
        if (answers[i]) count += 1;
      }
      return count / 15;
    };
    return [countRange(0, 14), countRange(15, 29), countRange(30, 44)];
  }, [answers]);

  const startFresh = () => {
    resetQuizDraft();
    setAnswers({});
    setCurrentIndex(0);
    setDirection(1);
    setPhase("question");
  };

  const resumeDraft = () => {
    if (!quizDraft) {
      startFresh();
      return;
    }
    setAnswers(quizDraft.answers);
    const clampedPos = Math.min(
      Math.max(quizDraft.position, 0),
      NARRATIVE_EVENTS.length - 1
    );
    setCurrentIndex(clampedPos);
    setDirection(1);
    setPhase("question");
  };

  const handleSelectOption = (letter: ChoiceLetter) => {
    if (isAdvancing || phase !== "question") return;
    setIsAdvancing(true);

    const nextAnswers: Record<number, ChoiceLetter> = {
      ...answers,
      [currentIndex]: letter,
    };
    setAnswers(nextAnswers);

    const nextPos = Math.min(currentIndex + 1, NARRATIVE_EVENTS.length - 1);
    updateQuizDraft(nextAnswers, nextPos);

    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
    }

    advanceTimerRef.current = window.setTimeout(async () => {
      setIsAdvancing(false);

      // Season breaks after Event 15 (index 14) and Event 30 (index 29)
      if (currentIndex === 14) {
        setBreakSeason(2);
        setPhase("season_break");
        return;
      }
      if (currentIndex === 29) {
        setBreakSeason(3);
        setPhase("season_break");
        return;
      }

      // Final event (Event 45, index 44)
      if (currentIndex === NARRATIVE_EVENTS.length - 1) {
        // Check if any earlier event is unanswered
        let firstMissing = -1;
        for (let i = 0; i < NARRATIVE_EVENTS.length; i += 1) {
          if (!nextAnswers[i]) {
            firstMissing = i;
            break;
          }
        }
        if (firstMissing !== -1) {
          setDirection(-1);
          setCurrentIndex(firstMissing);
          return;
        }
        setPhase("submitting");
        const finished = await completeAssessment(nextAnswers);
        if (finished) {
          router.push("/result");
        } else {
          setPhase("question");
        }
        return;
      }

      setDirection(1);
      setCurrentIndex((idx) => Math.min(idx + 1, NARRATIVE_EVENTS.length - 1));
    }, 140);
  };

  const handlePrev = () => {
    if (isAdvancing) return;
    if (currentIndex === 0) {
      setPhase("intro");
      return;
    }
    setDirection(-1);
    setCurrentIndex((idx) => Math.max(idx - 1, 0));
  };

  const handleNextManual = () => {
    if (isAdvancing || !answers[currentIndex]) return;
    if (currentIndex === 14) {
      setBreakSeason(2);
      setPhase("season_break");
      return;
    }
    if (currentIndex === 29) {
      setBreakSeason(3);
      setPhase("season_break");
      return;
    }
    if (currentIndex < NARRATIVE_EVENTS.length - 1) {
      setDirection(1);
      setCurrentIndex((idx) => idx + 1);
    }
  };

  // Unauthenticated gate
  if (hydrated && !currentUser) {
    return (
      <div className="legit-route-enter flex min-h-screen flex-col bg-light-surface">
        <Navbar />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 pb-14 pt-24 text-center sm:px-6">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-light-outline-variant bg-tunas-cream">
            <img
              src="/images/tunas-reading.png"
              alt="Tunas"
              className="h-[86%] w-[86%] object-contain"
            />
          </div>
          <span className="mt-5 rounded-full bg-light-surface-variant px-3.5 py-1 font-mono text-xs font-medium text-light-primary">
            {isId ? "Asesmen Pohon Karier · Gratis" : "Career Tree Reflection · Free"}
          </span>
          <h1 className="mt-3 font-display text-[34px] font-semibold leading-tight text-light-on-surface sm:text-[40px]">
            {isId
              ? "Masuk dulu supaya progres 45 skenariomu tersimpan"
              : "Sign in so your 45-scenario progress stays saved"}
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-light-on-surface-variant sm:text-base">
            {isId
              ? "Kamu bisa jeda di tengah perjalanan dan lanjut lagi kapan saja. Hasil 16 Pohon Kariermu juga otomatis tersimpan di dashboard pribadimu."
              : "You can pause anytime and pick up right where you left off. Your 16 Career Tree report is automatically saved to your personal dashboard."}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/auth?next=/quiz&mode=register"
              className="inline-flex items-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-white transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98]"
            >
              {isId ? "Daftar Gratis (1 Menit)" : "Register Free (1 Min)"}
              <Icon name="arrow_forward" size={16} />
            </Link>
            <Link
              href="/auth?next=/quiz"
              className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low px-5 py-3 text-sm font-medium text-light-on-surface transition-[background-color] duration-120 hover:bg-light-surface-container"
            >
              {isId ? "Sudah punya akun? Masuk" : "Already have an account? Sign In"}
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="legit-route-enter flex min-h-screen flex-col bg-light-surface-container-low">
      {/* Compact Quiz Top Header */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm font-medium text-light-on-surface-variant transition-[background-color,color] duration-120 hover:bg-light-surface-container hover:text-light-on-surface"
          >
            <Icon name="arrow_back" size={16} />
            <span className="hidden sm:inline">
              {isId ? "Dashboard" : "Dashboard"}
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <img
              src="/images/legit-emblem.png"
              alt="Legit"
              className="h-6 w-6 rounded-full object-contain"
            />
            <span className="font-display text-lg font-semibold text-light-primary">
              {isId ? "Pohon Karier" : "Career Tree"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {phase === "question" ? (
              <span className="rounded-full bg-light-surface-variant px-3 py-1 font-mono text-xs font-medium tabular-nums text-light-primary">
                {currentIndex + 1} / {NARRATIVE_EVENTS.length}
              </span>
            ) : (
              <span className="rounded-full bg-tunas-cream px-3 py-1 font-mono text-xs font-medium text-light-tertiary">
                45 {isId ? "Skenario" : "Scenarios"}
              </span>
            )}
          </div>
        </div>

        {/* 3-Season Segmented Progress Bar (scaleX composite-only) */}
        {phase === "question" || phase === "season_break" ? (
          <div className="mx-auto max-w-4xl px-4 pb-3 sm:px-6">
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((seasonNum, idx) => {
                const fill = seasonProgress[idx];
                const isCurrentSeason =
                  phase === "question" && activeEvent.season === seasonNum;
                return (
                  <div key={seasonNum} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={`font-medium ${
                          isCurrentSeason
                            ? "text-light-primary"
                            : "text-light-outline"
                        }`}
                      >
                        {SEASON_LABELS[seasonNum][locale]}
                      </span>
                      <span className="font-mono tabular-nums text-light-outline">
                        {Math.round(fill * 100)}%
                      </span>
                    </div>
                    <div className="relative">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container-highest">
                        <div
                          className="h-full w-full origin-left rounded-full bg-light-primary transition-transform duration-200 ease-out"
                          style={{ transform: `scaleX(${fill})` }}
                        />
                      </div>
                      {/* A bead of light rides the end of the season being played */}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none ${
                          isCurrentSeason ? "" : "opacity-0"
                        }`}
                        style={{ transform: `translateX(${fill * 100}%)` }}
                      >
                        <span className="absolute -left-3 -top-[9px] h-6 w-6 rounded-full bg-[radial-gradient(closest-side,rgba(242,184,75,0.6),transparent)]" />
                        <span className="absolute -left-[5px] -top-0.5 h-2.5 w-2.5 rounded-full border border-[#E0A33A] bg-[#FFF6DD]" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </header>

      {/* Main Stage */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
        {/* PHASE 1: INTRO */}
        {phase === "intro" ? (
          <div className="rounded-[28px] border border-light-outline-variant bg-white p-6 shadow-[0_16px_48px_-16px_rgba(30,27,22,0.1)] sm:p-10">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-light-outline-variant bg-tunas-cream">
                <img
                  src="/images/tunas-reading.png"
                  alt="Tunas membaca skenario"
                  className="h-[88%] w-[88%] object-contain"
                />
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-light-surface-variant px-3.5 py-1 font-mono text-xs font-medium text-light-primary">
                <Icon name="eco" size={14} />
                {isId ? "3 Musim · ~12 Menit · 1 Ketuk Lanjut" : "3 Seasons · ~12 Min · 1-Tap Advance"}
              </span>

              <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight text-light-on-surface sm:text-[40px]">
                {isId
                  ? "Rawat benihmu melewati 45 cerita dunia hukum"
                  : "Grow your seed through 45 law school moments"}
              </h1>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-light-on-surface-variant sm:text-base">
                {isId
                  ? "Tidak ada jawaban benar atau salah. Pilih respons yang paling terasa natural bagimu—setiap pilihan menumbuhkan benihmu menuju salah satu dari 16 Pohon Karier Hukum Indonesia."
                  : "There are no right or wrong answers. Pick the response that feels most natural to you—each choice shapes your seed into one of 16 Indonesian Legal Career Trees."}
              </p>

              {/* 3 Seasons Preview */}
              <div className="mt-6 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3">
                {[
                  {
                    num: "01",
                    title: isId ? "Musim 1: Akar" : "Season 1: Roots",
                    sub: isId ? "Peristiwa 1–15 · Kampus" : "Events 1–15 · Campus",
                  },
                  {
                    num: "02",
                    title: isId ? "Musim 2: Batang" : "Season 2: Trunk",
                    sub: isId ? "Peristiwa 16–30 · Kasus & Lomba" : "Events 16–30 · Cases & Moot",
                  },
                  {
                    num: "03",
                    title: isId ? "Musim 3: Daun" : "Season 3: Leaves",
                    sub: isId ? "Peristiwa 31–45 · Menjelang Lulus" : "Events 31–45 · Graduation",
                  },
                ].map((s) => (
                  <div
                    key={s.num}
                    className="rounded-[18px] border border-light-outline-variant/80 bg-light-surface-container-low p-3.5"
                  >
                    <span className="font-mono text-[11px] font-medium text-light-primary">
                      {s.num}
                    </span>
                    <p className="mt-0.5 font-display text-lg font-semibold text-light-on-surface">
                      {s.title}
                    </p>
                    <p className="text-xs text-light-on-surface-variant">{s.sub}</p>
                  </div>
                ))}
              </div>

              {/* Resume Draft Banner if draft exists */}
              {draftAnsweredCount > 0 ? (
                <div className="mt-6 flex w-full flex-col items-center justify-between gap-3 rounded-[20px] border border-light-primary/30 bg-light-surface-variant/60 p-4 text-left sm:flex-row">
                  <div>
                    <p className="text-sm font-semibold text-light-primary">
                      {isId
                        ? `Draf tersimpan: ${draftAnsweredCount} dari 45 skenario selesai`
                        : `Saved draft: ${draftAnsweredCount} of 45 scenarios answered`}
                    </p>
                    <p className="text-xs text-light-on-surface-variant">
                      {isId
                        ? "Lanjutkan tepat di titik terakhir kamu berhenti."
                        : "Pick up right where you paused."}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={resumeDraft}
                      className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-white transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98]"
                    >
                      {isId ? "Lanjutkan" : "Resume"}
                      <Icon name="arrow_forward" size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={startFresh}
                      className="rounded-full border border-light-outline-variant bg-white px-4 py-2.5 text-xs font-medium text-light-on-surface-variant hover:bg-light-surface-container"
                    >
                      {isId ? "Ulangi" : "Start Over"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={startFresh}
                    className="inline-flex items-center gap-2 rounded-full bg-light-primary px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98]"
                  >
                    {isId ? "Mulai Peristiwa 1" : "Start Event 1"}
                    <Icon name="arrow_forward" size={17} />
                  </button>
                  {savedResult ? (
                    <Link
                      href="/result"
                      className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low px-5 py-3.5 text-sm font-medium text-light-on-surface hover:bg-light-surface-container"
                    >
                      {isId ? "Lihat Hasil Sebelumnya" : "View Previous Result"}
                    </Link>
                  ) : null}
                </div>
              )}

              {/* RULE-5 Transparency Disclaimer */}
              <div className="mt-7 w-full rounded-[16px] border border-light-outline-variant/80 bg-light-surface-container-low px-4 py-3 text-left text-xs leading-relaxed text-light-on-surface-variant">
                <strong className="font-semibold text-light-on-surface">
                  {isId ? "Catatan Transparansi: " : "Transparency Note: "}
                </strong>
                {isId
                  ? "Pohon Karier adalah alat refleksi eksplorasi karier hukum berbasis literatur dan profil kerja profesi hukum Indonesia—bukan tes psikologi klinis atau diagnosis medis. Gunakan hasilmu sebagai titik awal diskusi, magang, dan eksplorasi kampus."
                  : "Career Tree is a literature-based legal career reflection tool grounded in Indonesian legal profession profiles—not a clinical psychological test or diagnosis. Use your result as a starting compass for internships, coursework, and exploration."}
              </div>
            </div>
          </div>
        ) : null}

        {/* PHASE 2: ACTIVE NARRATIVE EVENT */}
        {phase === "question" && activeEvent ? (
          <div>
            {/* Progressive Growth Pill & Season Context */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-white px-3 py-1 text-xs font-medium text-light-primary">
                <Icon name={growthStage.icon} size={14} />
                {growthStage.label}
              </span>
              <span className="font-mono text-xs text-light-outline">
                {isId ? "Ketuk satu pilihan untuk lanjut otomatis" : "Tap an option to continue"}
              </span>
            </div>

            <AnimatePresence mode="wait" custom={direction} onExitComplete={toTop}>
              <motion.section
                key={activeEvent.index}
                custom={direction}
                initial={{ opacity: 0, x: direction * 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -16, transition: { duration: 0.08 } }}
                transition={{ duration: 0.15, ease: EASE_UI }}
                className="rounded-[28px] border border-light-outline-variant bg-white p-6 shadow-[0_14px_40px_-14px_rgba(30,27,22,0.1)] sm:p-8"
              >
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-light-primary">
                  <span>{SEASON_LABELS[activeEvent.season][locale]}</span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {isId ? `Peristiwa ${activeEvent.index + 1}` : `Event ${activeEvent.index + 1}`}
                  </span>
                </div>

                <h1 className="mt-2 font-display text-[28px] font-semibold leading-snug text-light-on-surface sm:text-[34px]">
                  {activeEvent.title[locale]}
                </h1>

                <p className="mt-3 font-serif-accent text-[16px] leading-[1.7] text-light-on-surface/90 sm:text-[17px]">
                  {activeEvent.narrative[locale]}
                </p>

                {/* Blind A-D Choices (RULE-6: never show dimension codes) */}
                <div
                  role="radiogroup"
                  aria-label={activeEvent.title[locale]}
                  className="mt-6 space-y-3"
                >
                  {activeEvent.options.map((option) => {
                    const selected = answers[activeEvent.index] === option.letter;
                    return (
                      <button
                        key={option.letter}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleSelectOption(option.letter)}
                        className={`group flex w-full items-start gap-3.5 rounded-[18px] border p-4 text-left transition-[scale,border-color,background-color] duration-120 active:scale-[0.985] ${
                          selected
                            ? "border-light-primary bg-light-surface-variant/75 shadow-sm"
                            : "border-light-outline-variant bg-light-surface-container-low hover:border-light-primary/60 hover:bg-tunas-cream/35"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold transition-[background-color,color] duration-120 ${
                            selected
                              ? "bg-light-primary text-white"
                              : "border border-light-outline-variant bg-white text-light-on-surface-variant group-hover:border-light-primary group-hover:text-light-primary"
                          }`}
                        >
                          {option.letter}
                        </span>
                        <span className="text-sm leading-relaxed text-light-on-surface sm:text-[15px]">
                          {option.text[locale]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Navigation */}
                <div className="mt-7 flex items-center justify-between border-t border-light-outline-variant/60 pt-4">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant px-4 py-2 text-xs font-medium text-light-on-surface-variant transition-[scale,background-color] duration-120 hover:bg-light-surface-container active:scale-[0.97]"
                  >
                    <Icon name="arrow_back" size={14} />
                    {currentIndex === 0
                      ? isId
                        ? "Ringkasan"
                        : "Intro"
                      : isId
                        ? "Sebelumnya"
                        : "Back"}
                  </button>

                  <span className="hidden font-mono text-[11px] text-light-outline sm:inline">
                    {isId ? "Tersimpan otomatis" : "Auto-saved"}
                  </span>

                  <button
                    type="button"
                    disabled={!answers[currentIndex]}
                    onClick={handleNextManual}
                    className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container px-4 py-2 text-xs font-medium text-light-on-surface transition-[scale,background-color] duration-120 hover:bg-light-surface-container-high active:scale-[0.97] disabled:scale-100 disabled:opacity-40"
                  >
                    {isId ? "Lanjut" : "Next"}
                    <Icon name="arrow_forward" size={14} />
                  </button>
                </div>
              </motion.section>
            </AnimatePresence>
          </div>
        ) : null}

        {/* PHASE 3: SEASON BREAK (After Event 15 or Event 30) */}
        {phase === "season_break" ? (
          <motion.section
            key={`break-${breakSeason}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: EASE_UI }}
            className="rounded-[28px] border border-light-outline-variant bg-white p-7 text-center shadow-[0_18px_48px_-16px_rgba(30,27,22,0.12)] sm:p-10"
          >
            <SeasonTree season={breakSeason === 2 ? 1 : 2} className={`mx-auto w-full ${breakSeason === 2 ? "h-40" : "h-52"}`} />
            <EventCount season={breakSeason === 2 ? 1 : 2} locale={locale} />

            <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight text-light-on-surface sm:text-[38px]">
              {SEASON_BREAKS[breakSeason].title[locale]}
            </h1>

            <p className="mx-auto mt-3 max-w-lg font-serif-accent text-base leading-relaxed text-light-on-surface-variant">
              {SEASON_BREAKS[breakSeason].body[locale]}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setDirection(1);
                  setCurrentIndex(breakSeason === 2 ? 15 : 30);
                  setPhase("question");
                }}
                className="inline-flex items-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-white transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98]"
              >
                {SEASON_BREAKS[breakSeason].cta[locale]}
                <Icon name="arrow_forward" size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDirection(-1);
                  setCurrentIndex(breakSeason === 2 ? 14 : 29);
                  setPhase("question");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-5 py-3 text-sm font-medium text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <Icon name="arrow_back" size={15} />
                {SEASON_BREAKS[breakSeason].backLabel[locale]}
              </button>
            </div>
          </motion.section>
        ) : null}

        {/* PHASE 4: SUBMITTING */}
        {phase === "submitting" ? (
          <div className="flex flex-col items-center rounded-[28px] border border-light-outline-variant bg-white px-6 py-16 text-center shadow-sm">
            <div className="relative h-44 w-44 rounded-full bg-light-surface-container-low p-6">
              <EdgeLight height={176} loop />
              <SeasonTree season={3} className="h-full w-full" />
            </div>
            <h2 role="status" className="mt-7 font-display text-2xl font-semibold text-light-on-surface">
              {isId
                ? "Menumbuhkan Pohon Kariermu..."
                : "Growing your Career Tree..."}
            </h2>
            <p className="mt-1.5 text-sm text-light-on-surface-variant">
              {isId
                ? "Menghitung korelasi 12 dimensi dengan 16 Pohon Karier Hukum Indonesia."
                : "Matching your 12 work-style dimensions across 16 Indonesian Legal Career Trees."}
            </p>
          </div>
        ) : null}
      </main>
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-light-surface-container-low text-sm text-light-on-surface-variant">
          Memuat kuesioner...
        </div>
      }
    >
      <QuizPageInner />
    </Suspense>
  );
}
