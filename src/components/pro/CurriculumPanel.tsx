"use client";

import React, { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import { TREE_MAP } from "@/data/trees";
import { createCurriculum, proErrorText, saveCompleted, type Curriculum } from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

export function CurriculumPanel({
  userId,
  initial,
  active,
}: {
  userId: string;
  initial: Curriculum | null;
  /** Without active Pro the saved curriculum stays readable, but no new one can be made. */
  active: boolean;
}) {
  const { locale, savedResult } = useApp();
  const isId = locale === "id";
  const [curriculum, setCurriculum] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<BilingualText | null>(null);

  const match = savedResult ? TREE_MAP[savedResult.primaryTreeId] : null;
  const outdated = Boolean(curriculum && match && curriculum.tree_id !== match.id);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      setCurriculum(await createCurriculum());
    } catch (e) {
      setError(proErrorText(e));
    }
    setBusy(false);
  };

  const toggle = async (key: string) => {
    if (!curriculum) return;
    const completed = curriculum.completed.includes(key)
      ? curriculum.completed.filter((k) => k !== key)
      : [...curriculum.completed, key];
    setCurriculum({ ...curriculum, completed });
    setError(null);
    try {
      await saveCompleted(userId, completed);
    } catch (e) {
      setCurriculum(curriculum);
      setError(proErrorText(e));
    }
  };

  const createButton = active && match && (
    <button
      type="button"
      onClick={create}
      disabled={busy}
      className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-light-primary px-6 py-3 text-label-lg text-light-on-primary shadow-sm transition-colors duration-120 hover:bg-light-primary-container disabled:cursor-wait disabled:opacity-60"
    >
      <Icon name="auto_awesome" size={16} />
      {busy
        ? isId
          ? "Tunas sedang menyusun, bisa sampai 2 menit..."
          : "Tunas is writing it, this can take 2 minutes..."
        : isId
          ? `Susun kurikulum ${match.profession.id}`
          : `Create my ${match.profession.en} curriculum`}
    </button>
  );

  const total = curriculum?.phases.reduce((n, p) => n + p.steps.length, 0) ?? 0;
  const done = curriculum?.completed.length ?? 0;

  return (
    <section aria-labelledby="kurikulum" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 id="kurikulum" className="font-headline text-headline-md text-light-on-surface">
          {curriculum
            ? isId
              ? `Kurikulum ${TREE_MAP[curriculum.tree_id].profession.id}`
              : `${TREE_MAP[curriculum.tree_id].profession.en} curriculum`
            : isId
              ? "Kurikulum belajarmu"
              : "Your curriculum"}
        </h2>
        <p className="text-body-sm text-light-on-surface-variant">
          {curriculum
            ? isId
              ? `${done} dari ${total} langkah selesai. Disusun AI, jadi cek syarat resmi ke sumbernya.`
              : `${done} of ${total} steps done. Written by AI, so check official requirements at the source.`
            : isId
              ? "Empat fase, dari dasar sampai siap magang, sesuai profesi yang cocok denganmu."
              : "Four phases, from the basics to internship-ready, for your matched profession."}
        </p>
      </div>

      {curriculum && (
        <div
          role="progressbar"
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label={isId ? "Kemajuan kurikulum" : "Curriculum progress"}
          className="h-2 overflow-hidden rounded-full bg-light-surface-container-high"
        >
          <div
            className="h-full origin-left rounded-full bg-light-primary transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${total ? done / total : 0})` }}
          />
        </div>
      )}

      {outdated && active && (
        <p className="text-body-sm text-light-on-surface">
          {isId
            ? "Hasil tesmu sudah berubah. Kurikulum baru akan menggantikan yang ini beserta kemajuannya."
            : "Your result has changed. A new curriculum replaces this one and its progress."}
        </p>
      )}
      {(!curriculum || outdated) && createButton}
      {error && (
        <p role="alert" className="text-body-sm text-red-700">
          {error[locale]}
        </p>
      )}

      {curriculum?.phases.map((phase, i) => (
        <div
          key={i}
          className="rounded-2xl border border-light-outline-variant bg-light-surface p-5 sm:p-6"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {i + 1}. {phase.title[locale]}
            </h3>
            {phase.weeks && (
              <span className="shrink-0 text-label-sm text-light-on-surface-variant tabular-nums">
                {isId ? "Minggu" : "Weeks"} {phase.weeks}
              </span>
            )}
          </div>
          <ul className="mt-4 flex flex-col gap-4">
            {phase.steps.map((step) => {
              const checked = curriculum.completed.includes(step.key);
              return (
                <li key={step.key}>
                  <label className="flex cursor-pointer gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(step.key)}
                      className="mt-1 h-4 w-4 shrink-0 accent-light-primary"
                    />
                    <span className="flex flex-col gap-0.5">
                      <span
                        className={`text-label-lg ${checked ? "text-light-on-surface-variant line-through" : "text-light-on-surface"}`}
                      >
                        {step.title[locale]}
                      </span>
                      <span className="text-body-sm text-light-on-surface-variant">
                        {step.detail[locale]}
                      </span>
                      <span className="text-body-sm text-light-primary">
                        {isId ? "Hasil: " : "Output: "}
                        {step.output[locale]}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
