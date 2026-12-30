"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  branchKeys,
  choosingKeys,
  deepeningKeys,
  readinessKeys,
  scoreTrees,
  truthKeys,
  VALUE_PAIRS,
  valueKeys,
  type PremiumAnswers,
} from "../../../supabase/functions/_shared/premiumScoring";
import { Icon } from "@/components/ui/Icon";
import { PREMIUM_BANK } from "@/data/premium/bank";
import {
  ASPECT_INFO,
  fillProfession,
  READINESS_SCALE,
  TASK_SCALE,
  TRUTH_CHOICES,
  VALUE_CHOICES,
} from "@/data/premium/shared";
import { TREE_MAP } from "@/data/trees";
import { branchOrder, isChosen, mixedTasks } from "@/lib/premium";
import { TREE_IMAGE_MAP } from "@/lib/treeImages";
import type { BilingualText, Locale, TreeId } from "@/types/legit";

const TOTAL = 57;
const ADVANCE_MS = 180;

interface Choice {
  value: number | string;
  label: string;
}

interface Step {
  part: BilingualText;
  title: string;
  hint?: string;
  /** Empty on the page that reveals the chosen profession. */
  items: { key: string; text: string; choices?: Choice[] }[];
  /** For 1 to 5 questions: what 1 and 5 mean. */
  scale?: readonly [BilingualText, BilingualText];
  tree?: TreeId;
}

const pages = <T,>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));

function buildSteps(trees: TreeId[], chosen: TreeId | null, locale: Locale): Step[] {
  const isId = locale === "id";
  const steps: Step[] = [
    ...pages(mixedTasks(trees), 4).map((page) => ({
      part: { id: "Tugas harian", en: "Daily tasks" },
      title: isId ? "Seberapa ingin kamu mengerjakan tugas ini?" : "How much would you like to do this task?",
      hint: isId
        ? "Bayangkan ini pekerjaan sehari-harimu, bukan sekali saja."
        : "Picture it as your everyday work, not a one-off.",
      scale: TASK_SCALE,
      items: page.map(({ key, tree, index }) => ({ key, text: PREMIUM_BANK[tree].tasks[index][locale] })),
    })),
    ...valueKeys().map((key, i) => ({
      part: { id: "Nilai kerja", en: "Work values" },
      title: isId ? "Mana yang lebih penting buatmu?" : "Which matters more to you?",
      items: [
        {
          key,
          text: "",
          choices: VALUE_PAIRS[i].map((value, side) => ({ value, label: VALUE_CHOICES[i][side][locale] })),
        },
      ],
    })),
    ...trees.map((tree) => ({
      part: { id: "Sisi berat", en: "The hard side" },
      title: isId
        ? `Setelah tahu ini, apakah kamu masih tertarik jadi ${fillProfession("{p}", TREE_MAP[tree].profession.id)}?`
        : `Knowing this, are you still interested in this profession: ${fillProfession("{p}", TREE_MAP[tree].profession.en)}?`,
      tree,
      items: truthKeys(tree).map((key, i) => ({
        key,
        text: PREMIUM_BANK[tree].truths[i][locale],
        choices: TRUTH_CHOICES.map(({ score, label }) => ({ value: score, label: label[locale] })),
      })),
    })),
  ];
  if (!chosen) return steps;

  const { profession } = TREE_MAP[chosen];
  const statements = Object.values(ASPECT_INFO).flatMap((aspect) => aspect.statements);
  return [
    ...steps,
    { part: { id: "Pilihan", en: "Your match" }, title: profession[locale], tree: chosen, items: [] },
    ...branchKeys(chosen).map((key, i) => {
      const question = PREMIUM_BANK[chosen].questions[i];
      return {
        part: { id: "Spesialisasi", en: "Specialization" },
        title: question.prompt[locale],
        items: [
          {
            key,
            text: "",
            choices: branchOrder(key).map((branch) => ({ value: branch, label: question.options[branch][locale] })),
          },
        ],
      };
    }),
    ...pages(readinessKeys(chosen), 3).map((page, pageIndex) => ({
      part: { id: "Kesiapan", en: "Readiness" },
      title: isId ? "Seberapa sesuai ini dengan kondisimu sekarang?" : "How true is this for you right now?",
      hint: isId
        ? `Untuk profesi ${fillProfession("{p}", profession.id)}. Jawab apa adanya, tidak ada jawaban yang salah.`
        : `For this profession: ${fillProfession("{p}", profession.en)}. Answer honestly, no answer is wrong.`,
      scale: READINESS_SCALE,
      items: page.map((key, i) => ({
        key,
        text: fillProfession(statements[pageIndex * 3 + i][locale], profession[locale]),
      })),
    })),
  ];
}

const isDone = (step: Step, answers: PremiumAnswers) =>
  step.items.every(({ key }) => answers[key] !== undefined);

/** Where to continue: the first page with an open question, or the reveal just before it. */
function resumeAt(steps: Step[], answers: PremiumAnswers): number {
  const open = steps.findIndex((step) => !isDone(step, answers));
  if (open === -1) return steps.length - 1;
  return open > 0 && steps[open - 1].items.length === 0 ? open - 1 : open;
}

const choiceClass = (selected: boolean) =>
  `cursor-pointer border text-left transition-[background-color,border-color,color] duration-120 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-light-primary ${
    selected
      ? "border-light-primary bg-light-primary text-white"
      : "border-light-outline-variant bg-white text-light-on-surface hover:border-light-primary"
  }`;

export function PremiumTest({
  trees,
  initialAnswers,
  locale,
  onSave,
  onFinish,
  onExit,
}: {
  trees: TreeId[];
  initialAnswers: PremiumAnswers;
  locale: Locale;
  /** Resolves to false when the answers are only on this device. */
  onSave: (answers: PremiumAnswers) => Promise<boolean>;
  /** Resolves to what went wrong, or null. */
  onFinish: (answers: PremiumAnswers) => Promise<BilingualText | null>;
  onExit: () => void;
}) {
  const isId = locale === "id";
  const chosenOf = (given: PremiumAnswers) =>
    isChosen(trees, given) ? (scoreTrees(trees, given)[0].treeId as TreeId) : null;

  const [answers, setAnswers] = useState(initialAnswers);
  const chosen = chosenOf(answers);
  const steps = useMemo(() => buildSteps(trees, chosen, locale), [trees, chosen, locale]);
  const [index, setIndex] = useState(() => resumeAt(steps, initialAnswers));
  const [offline, setOffline] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<BilingualText | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const shownIndex = useRef(index);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A new page starts at its top, with the question read out first
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (shownIndex.current !== index) heading.current?.focus({ preventScroll: true });
    shownIndex.current = index;
  }, [index]);

  const step = steps[index];
  const done = isDone(step, answers);
  const isLast = chosen !== null && index === steps.length - 1;
  const answered = [...choosingKeys(trees), ...(chosen ? deepeningKeys(chosen) : [])].filter(
    (key) => answers[key] !== undefined
  ).length;

  const goTo = (next: number) => {
    window.clearTimeout(timer.current);
    setError(null);
    setIndex(next);
  };

  const finish = async () => {
    // Going back can leave a hole: changed answers may have led to another profession
    const open = steps.findIndex((s) => !isDone(s, answers));
    if (open !== -1) return goTo(open);
    setFinishing(true);
    const problem = await onFinish(answers);
    if (problem) {
      setError(problem);
      setFinishing(false);
    }
  };

  const answer = (key: string, value: number | string, viaPointer: boolean) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    void onSave(next).then((saved) => setOffline(!saved));
    // One question on the page: a click moves on. Arrow keys only select, so they can be corrected.
    if (viaPointer && step.items.length === 1 && !isLast) {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setIndex(index + 1), ADVANCE_MS);
    }
  };

  const choices = (item: Step["items"][number], options: Choice[], className: string, round: string) =>
    options.map(({ value, label }) => (
      <label key={value} className={`${className} ${round} ${choiceClass(answers[item.key] === value)}`}>
        <input
          type="radio"
          name={item.key}
          value={value}
          checked={answers[item.key] === value}
          onChange={(e) => answer(item.key, value, (e.nativeEvent as MouseEvent).detail > 0)}
          // Clicking the answer that is already chosen also moves on
          onClick={(e) => {
            if (e.detail > 0 && answers[item.key] === value) answer(item.key, value, true);
          }}
          className="sr-only"
        />
        {label}
      </label>
    ));

  return (
    <div className="flex min-h-screen flex-col bg-light-surface-container-low">
      <header className="sticky top-0 z-30 border-b border-light-outline-variant/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1.5 pr-2.5 text-sm font-medium text-light-on-surface-variant hover:text-light-on-surface"
          >
            <Icon name="close" size={16} />
            {isId ? "Simpan & keluar" : "Save & exit"}
          </button>
          <span className="text-sm font-medium text-light-on-surface">{step.part[locale]}</span>
          <span className="font-mono text-xs tabular-nums text-light-on-surface-variant">
            {answered}/{TOTAL}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={isId ? "Pertanyaan terjawab" : "Questions answered"}
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={answered}
          className="h-1 w-full overflow-hidden bg-light-surface-container-highest"
        >
          <div
            className="h-full origin-left bg-light-primary transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${answered / TOTAL})` }}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-8 sm:px-6 sm:py-12">
        {step.items.length === 0 && step.tree ? (
          <section className="flex flex-col items-center gap-3 text-center">
            <img
              src={TREE_IMAGE_MAP[step.tree]}
              alt=""
              className="h-44 w-44 rounded-full bg-tunas-cream object-contain p-3"
            />
            <p className="text-sm text-light-on-surface-variant">
              {isId ? "Yang paling cocok di antara tiga pilihanmu" : "The best fit among your three"}
            </p>
            <h1
              ref={heading}
              tabIndex={-1}
              className="font-display text-[34px] font-semibold leading-tight text-balance text-light-primary outline-none sm:text-[42px]"
            >
              {step.title}
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-light-on-surface-variant sm:text-base">
              {isId
                ? "Tinggal 14 pertanyaan lagi: 5 untuk menemukan spesialisasimu dan 9 untuk melihat kesiapanmu."
                : "Just 14 questions left: 5 to find your specialization and 9 to see how ready you are."}
            </p>
          </section>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <h1
                ref={heading}
                tabIndex={-1}
                className="font-display text-[26px] font-semibold leading-snug text-balance text-light-on-surface outline-none sm:text-[32px]"
              >
                {step.title}
              </h1>
              {step.hint && <p className="text-sm text-light-on-surface-variant sm:text-base">{step.hint}</p>}
            </div>

            <div className="flex flex-col gap-4">
              {step.items.map((item) =>
                step.scale ? (
                  <fieldset
                    key={item.key}
                    className="rounded-2xl border border-light-outline-variant bg-white p-4 sm:p-5"
                  >
                    <legend className="float-left mb-3 w-full text-base leading-relaxed text-light-on-surface">
                      {item.text}
                    </legend>
                    <div className="clear-both grid grid-cols-5 gap-2">
                      {choices(
                        item,
                        [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) })),
                        "flex h-11 items-center justify-center font-mono text-sm font-semibold",
                        "rounded-xl"
                      )}
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-light-on-surface-variant">
                      <span>1 = {step.scale[0][locale]}</span>
                      <span>5 = {step.scale[1][locale]}</span>
                    </div>
                  </fieldset>
                ) : item.text ? (
                  <fieldset
                    key={item.key}
                    className="rounded-2xl border border-light-outline-variant bg-white p-4 sm:p-5"
                  >
                    <legend className="float-left mb-3 w-full text-base leading-relaxed text-light-on-surface">
                      {item.text}
                    </legend>
                    <div className="clear-both grid grid-cols-3 gap-2">
                      {choices(
                        item,
                        item.choices ?? [],
                        "flex min-h-11 items-center justify-center px-2 py-2 text-center! text-[13px] font-medium leading-tight sm:text-sm",
                        "rounded-xl"
                      )}
                    </div>
                  </fieldset>
                ) : (
                  <fieldset key={item.key} className="grid gap-3">
                    <legend className="sr-only">{step.title}</legend>
                    {choices(
                      item,
                      item.choices ?? [],
                      "px-5 py-4 text-base leading-relaxed sm:px-6 sm:py-5",
                      "rounded-2xl"
                    )}
                  </fieldset>
                )
              )}
            </div>
          </>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error[locale]}
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0 || finishing}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-3 text-sm font-medium text-light-on-surface-variant hover:bg-light-surface-container disabled:invisible"
          >
            <Icon name="arrow_back" size={16} />
            {isId ? "Kembali" : "Back"}
          </button>
          <button
            type="button"
            onClick={() => (isLast ? void finish() : goTo(index + 1))}
            disabled={!done || finishing}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-white transition-[scale,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-light-surface-container-highest disabled:text-light-outline"
          >
            {finishing
              ? isId
                ? "Menghitung hasil..."
                : "Calculating..."
              : isLast
                ? isId
                  ? "Lihat hasil"
                  : "See my result"
                : isId
                  ? "Lanjut"
                  : "Next"}
            <Icon name="arrow_forward" size={16} />
          </button>
        </div>
        {offline && (
          <p role="status" className="text-center text-xs text-light-on-surface-variant">
            {isId
              ? "Belum tersimpan ke akunmu. Jawabanmu aman di perangkat ini, dan kami coba lagi di jawaban berikutnya."
              : "Not saved to your account yet. Your answers are safe on this device, and we'll retry with your next answer."}
          </p>
        )}
      </main>
    </div>
  );
}
