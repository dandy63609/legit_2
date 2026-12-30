"use client";

import React from "react";
import { ASPECTS, type TreeScore } from "../../../supabase/functions/_shared/premiumScoring";
import { Icon } from "@/components/ui/Icon";
import { ASPECT_INFO, STAGE_INFO, TRUTH_CHOICES, VALUE_INFO } from "@/data/premium/shared";
import { TREE_MAP } from "@/data/trees";
import type { SavedPremiumResult } from "@/lib/premium";
import { doubtsOf, rankedBranches, rankedValues, semesterPlan, strongestBranches } from "@/lib/premiumReport";
import { TREE_IMAGE_MAP } from "@/lib/treeImages";
import type { Locale, TreeId } from "@/types/legit";

function Section({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl font-semibold leading-snug text-light-on-surface">{title}</h2>
        {intro && <p className="max-w-2xl text-sm leading-relaxed text-light-on-surface-variant">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function Bar({ label, value, shown, strong = false }: { label: string; value: number; shown: string; strong?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-light-on-surface">{label}</span>
        <span className="font-mono text-xs tabular-nums text-light-on-surface-variant">{shown}</span>
      </div>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-light-surface-container-high">
        <div
          className={`h-full rounded-full ${strong ? "bg-light-primary" : "bg-light-outline"}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function reading({ values, truths }: TreeScore, isId: boolean): string {
  const fit = isId
    ? `Nilai kerjamu ${values >= 65 ? "cukup" : values >= 50 ? "sebagian" : "kurang"} sejalan`
    : `Your work values ${values >= 65 ? "match fairly well" : values >= 50 ? "partly match" : "match less"}`;
  const interest =
    truths >= 67
      ? isId
        ? "minatmu bertahan setelah tahu sisi beratnya"
        : "your interest held up after seeing the hard side"
      : isId
        ? "sisi beratnya membuatmu ragu"
        : "the hard side gave you doubts";
  return `${fit}${isId ? ", dan " : ", and "}${interest}.`;
}

export function PremiumReport({ saved, locale }: { saved: SavedPremiumResult; locale: Locale }) {
  const isId = locale === "id";
  const { result, answers } = saved;
  const tree = TREE_MAP[result.treeId];
  const branches = rankedBranches(result.treeId, result.branches);
  const strongest = strongestBranches(branches);
  const doubts = doubtsOf(result.treeId, answers);
  const stage = STAGE_INFO[result.stage];
  const c = result.valueCycles;
  const score = (n: number) => `${n}/100`;
  const decimal = (n: number) =>
    n.toLocaleString(isId ? "id-ID" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col items-center gap-6 rounded-3xl bg-tunas-cream p-6 text-center md:flex-row md:gap-10 md:p-10 md:text-left">
        <img
          src={TREE_IMAGE_MAP[tree.id]}
          alt=""
          className="h-40 w-40 shrink-0 rounded-full bg-white object-contain p-3 md:h-52 md:w-52"
        />
        <div className="flex flex-col items-center gap-3 md:items-start">
          <p className="text-sm text-light-on-surface-variant">
            {isId ? "Paling cocok di antara tiga pilihanmu" : "The best fit among your three"}
          </p>
          <h1 className="font-display text-[34px] font-semibold leading-tight text-balance text-light-primary md:text-[44px]">
            {tree.profession[locale]}
          </h1>
          <dl className="grid gap-3 text-sm sm:grid-cols-2 sm:gap-x-8">
            <div>
              <dt className="text-light-on-surface-variant">{isId ? "Spesialisasi" : "Specialization"}</dt>
              <dd className="font-semibold text-light-on-surface">
                {strongest.map((branch) => branch.name[locale]).join(isId ? " dan " : " and ")}
              </dd>
            </div>
            <div>
              <dt className="text-light-on-surface-variant">{isId ? "Kesiapan" : "Readiness"}</dt>
              <dd className="font-semibold text-light-on-surface">
                {stage.name[locale]} ({decimal(result.readiness.total)}/5)
              </dd>
            </div>
          </dl>
          <p className="max-w-xl text-sm leading-relaxed text-light-on-surface-variant">
            {stage.message[locale]}
          </p>
        </div>
      </section>

      <Section title={isId ? "Langkahmu semester ini" : "Your steps this semester"}>
        <ol className="flex flex-col divide-y divide-light-outline-variant rounded-2xl border border-light-outline-variant bg-white px-5">
          {semesterPlan(result, answers, locale).map((text, i) => (
            <li key={text} className="flex gap-4 py-4 text-base leading-relaxed text-light-on-surface">
              <span className="font-mono text-sm font-semibold leading-[26px] text-light-primary">{i + 1}</span>
              {text}
            </li>
          ))}
        </ol>
      </Section>

      <Section
        title={isId ? "Tiga profesi, dibandingkan" : "The three professions compared"}
        intro={
          isId
            ? "Skor ini membandingkan ketiganya dari jawabanmu. Ini bukan peluang diterima atau berhasil."
            : "These scores compare the three using your answers. They are not your chance of being hired or succeeding."
        }
      >
        <ul className="grid gap-4 md:grid-cols-3">
          {result.trees.map((entry, i) => (
            <li
              key={entry.treeId}
              className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 ${
                i === 0 ? "border-light-primary" : "border-light-outline-variant"
              }`}
            >
              <div className="flex items-start justify-between gap-3 md:min-h-14">
                <h3 className="text-base font-semibold leading-snug text-light-on-surface">
                  {TREE_MAP[entry.treeId as TreeId].profession[locale]}
                </h3>
                <span className="font-mono text-2xl font-semibold leading-none tabular-nums text-light-primary">
                  {entry.final}
                </span>
              </div>
              <Bar strong={i === 0} label={isId ? "Tugas harian" : "Daily tasks"} value={entry.tasks} shown={score(entry.tasks)} />
              <Bar strong={i === 0} label={isId ? "Nilai kerja" : "Work values"} value={entry.values} shown={score(entry.values)} />
              <Bar strong={i === 0} label={isId ? "Tahan sisi berat" : "Hard side"} value={entry.truths} shown={score(entry.truths)} />
              <p className="text-sm leading-relaxed text-light-on-surface-variant">{reading(entry, isId)}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title={isId ? "Spesialisasimu" : "Your specialization"}
        intro={isId ? "Seberapa sering kamu memilih tiap bidang dari 5 pertanyaan." : "How often you chose each field in 5 questions."}
      >
        <ul className="grid gap-4 md:grid-cols-2">
          {branches.map((branch) => {
            const top = strongest.includes(branch);
            return (
              <li
                key={branch.name.id}
                className={`flex flex-col gap-3 rounded-2xl border bg-white p-5 ${
                  top ? "border-light-primary" : "border-light-outline-variant"
                }`}
              >
                <Bar strong={top} label={branch.name[locale]} value={branch.share} shown={`${branch.share / 20}/5`} />
                <p className="text-sm leading-relaxed text-light-on-surface-variant">{branch.about[locale]}</p>
                {top && (
                  <p className="text-sm leading-relaxed text-light-on-surface">
                    <span className="font-semibold">{isId ? "Langkah berikutnya: " : "Next step: "}</span>
                    {branch.nextStep[locale]}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Section>

      <div className="grid gap-12 md:grid-cols-2 md:gap-10">
        <Section title={isId ? "Nilai kerjamu" : "Your work values"}>
          <div className="flex flex-col gap-4 rounded-2xl border border-light-outline-variant bg-white p-5">
            {rankedValues(result.valueWins).map((value, i) => (
              <Bar
                key={value}
                strong={i === 0}
                label={VALUE_INFO[value].name[locale]}
                value={result.valueWins[value] * 25}
                shown={`${result.valueWins[value]}/4`}
              />
            ))}
            <p
              className={`text-sm leading-relaxed ${
                c >= 3 ? "rounded-xl bg-light-tertiary-container p-3 text-light-on-tertiary-container" : "text-light-on-surface-variant"
              }`}
            >
              {c === 0
                ? isId
                  ? "Pilihanmu konsisten: urutan prioritas nilaimu jelas."
                  : "Your choices are consistent: your priorities are clear."
                : c < 3
                  ? isId
                    ? `Pilihanmu cukup konsisten (${c} pilihan berputar dari maksimal 5).`
                    : `Your choices are fairly consistent (${c} of at most 5 go round in a circle).`
                  : isId
                    ? "Prioritas nilaimu mungkin belum jelas. Itu wajar, dan bisa kamu renungkan lagi."
                    : "Your priorities may not be clear yet. That's normal, and worth reflecting on."}
            </p>
          </div>
        </Section>

        <Section title={isId ? "Kesiapanmu" : "Your readiness"}>
          <div className="flex flex-col gap-4 rounded-2xl border border-light-outline-variant bg-white p-5">
            {ASPECTS.map((aspect) => (
              <Bar
                key={aspect}
                strong={aspect !== result.weakest}
                label={ASPECT_INFO[aspect].name[locale]}
                value={result.readiness[aspect] * 20}
                shown={`${decimal(result.readiness[aspect])}/5`}
              />
            ))}
            <p className="text-sm leading-relaxed text-light-on-surface-variant">
              {isId ? "Yang paling perlu ditambah: " : "Needs the most work: "}
              <span className="font-semibold text-light-on-surface">
                {ASPECT_INFO[result.weakest].name[locale]}
              </span>
            </p>
          </div>
        </Section>
      </div>

      <Section title={isId ? "Yang membuatmu ragu" : "What gave you doubts"}>
        {doubts.length === 0 ? (
          <p className="text-base text-light-on-surface-variant">
            {isId
              ? "Tidak ada. Kamu tetap tertarik setelah membaca ketiga sisi berat profesi ini."
              : "Nothing. You stayed interested after reading all three hard sides of this profession."}
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-light-outline-variant rounded-2xl border border-light-outline-variant bg-white px-5">
            {doubts.map(({ text, score: given }) => (
              <li key={text.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <span className="text-base leading-relaxed text-light-on-surface">{text[locale]}</span>
                <span className="shrink-0 text-sm text-light-on-surface-variant">
                  {TRUTH_CHOICES.find((choice) => choice.score === given)?.label[locale]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <details className="group rounded-2xl border border-light-outline-variant bg-white p-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-semibold text-light-on-surface [&::-webkit-details-marker]:hidden">
          {isId ? "Cara menghitungnya" : "How this was calculated"}
          <Icon name="expand_more" size={18} className="transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <ul className="flex list-disc flex-col gap-2 pl-5 pt-4 text-sm leading-relaxed text-light-on-surface-variant">
          {(isId
            ? [
                "Tugas harian (50%): rata-rata jawabanmu untuk 8 tugas tiap profesi, diubah ke skala 0 sampai 100.",
                "Nilai kerja (25%): seberapa mirip urutan nilaimu dengan nilai yang khas di profesi itu. 50 berarti tidak ada hubungan.",
                "Sisi berat (25%): tetap tertarik 2 poin, jadi ragu 1, tidak sanggup 0, dibagi 6 poin maksimal.",
                "Kalau skornya sama, profesi dengan skor tugas lebih tinggi didahulukan, lalu urutan dari tes gratis.",
                "Kesiapan: rata-rata 9 pernyataan. Di bawah 2,5 Benih, di bawah 3,5 Tunas, di bawah 4,2 Pohon muda, selebihnya Siap berbuah.",
              ]
            : [
                "Daily tasks (50%): your average answer for each profession's 8 tasks, turned into a 0 to 100 scale.",
                "Work values (25%): how similar your order of values is to what is typical of that profession. 50 means no relation.",
                "Hard side (25%): still interested 2 points, now unsure 1, can't do it 0, out of 6 points.",
                "If scores are equal, the profession with the higher task score comes first, then the free test's order.",
                "Readiness: the average of 9 statements. Below 2.5 Seed, below 3.5 Sprout, below 4.2 Young tree, otherwise Ready to bear fruit.",
              ]
          ).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
