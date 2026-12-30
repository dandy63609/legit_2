import {
  truthKeys,
  WORK_VALUES,
  type PremiumAnswers,
  type PremiumResult,
  type WorkValue,
} from "../../supabase/functions/_shared/premiumScoring";
import { PREMIUM_BANK, type Branch } from "@/data/premium/bank";
import { ASPECT_INFO, fillProfession, VALUE_INFO } from "@/data/premium/shared";
import { TREE_MAP } from "@/data/trees";
import type { BilingualText, Locale, TreeId } from "@/types/legit";

export interface RankedBranch extends Branch {
  /** 0 to 100. */
  share: number;
}

/** The four specializations, strongest first; equal ones keep the bank's order. */
export const rankedBranches = (tree: TreeId, counts: readonly number[]): RankedBranch[] =>
  PREMIUM_BANK[tree].branches
    .map((branch, i) => ({ ...branch, share: counts[i] * 20 }))
    .sort((a, b) => b.share - a.share);

/** The strongest specialization, or both when two tie. */
export const strongestBranches = (branches: readonly RankedBranch[]) =>
  branches.filter((branch) => branch.share === branches[0].share);

export const rankedValues = (wins: Record<WorkValue, number>): WorkValue[] =>
  [...WORK_VALUES].sort((a, b) => wins[b] - wins[a]);

/** Hard sides the student answered with "unsure" or "can't", in the order they were asked. */
export const doubtsOf = (tree: TreeId, answers: PremiumAnswers) =>
  truthKeys(tree)
    .map((key, i) => ({ text: PREMIUM_BANK[tree].truths[i], score: Number(answers[key]) }))
    .filter(({ score }) => score < 2);

/** This semester's 3 or 4 steps, by the rules of the scoring document. */
export function semesterPlan(result: PremiumResult & { treeId: TreeId }, answers: PremiumAnswers, locale: Locale): string[] {
  const isId = locale === "id";
  const tree = TREE_MAP[result.treeId];
  const profession = fillProfession("{p}", tree.profession[locale]);
  const [branch] = rankedBranches(result.treeId, result.branches);
  const [doubt] = doubtsOf(result.treeId, answers);
  const [value] = rankedValues(result.valueWins);
  const { name, foundIn } = VALUE_INFO[value];
  const fit = result.trees[0].values;
  const neighbors = tree.neighbors.map((id) => TREE_MAP[id].profession[locale]).join(isId ? " dan " : " and ");

  const valueStep: BilingualText =
    fit < 55
      ? {
          id: `Nilai kerja utamamu (${name.id}) kurang khas di profesi ini. Cari lingkungan kerja ${profession} yang lebih dekat dengan ${foundIn.id}, atau jelajahi profesi tetangga: ${neighbors}.`,
          en: `Your main work value (${name.en}) is less typical of this profession. Look for workplaces in this profession that are closer to ${foundIn.en}, or explore neighbouring professions: ${neighbors}.`,
        }
      : {
          id: `Gunakan nilai utamamu (${name.id}) sebagai pertimbangan saat memilih tempat magang.`,
          en: `Use your main work value (${name.en}) as a guide when choosing where to intern.`,
        };

  return [
    branch.nextStep[locale],
    fillProfession(ASPECT_INFO[result.weakest].advice[locale], tree.profession[locale]),
    ...(doubt
      ? [
          isId
            ? `Tanyakan ke praktisi ${profession} bagaimana mereka menghadapi: ${doubt.text.id}.`
            : `Ask someone in this profession (${profession}) how they deal with this: ${doubt.text.en}.`,
        ]
      : []),
    valueStep[locale],
  ];
}
