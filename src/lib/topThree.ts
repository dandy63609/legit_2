import { TREE_MAP } from "@/data/trees";
import type {
  BilingualText,
  CareerTreeProfile,
  OpportunityListing,
  QuizResult,
  TreeId,
} from "@/types/legit";

export interface TopThreeEntry {
  tree: CareerTreeProfile;
  closeness: BilingualText;
}

/** The free result never shows a score, only one of these three labels. */
export function closenessLabel(percentage: number): BilingualText {
  if (percentage >= 85) return { id: "Sangat dekat", en: "Very close" };
  if (percentage >= 75) return { id: "Dekat", en: "Close" };
  return { id: "Cukup dekat", en: "Fairly close" };
}

/** The three closest professions as equals: in tree-number order, so position never hints at a winner. */
export function topThree(result: QuizResult): TopThreeEntry[] {
  return result.ranking
    .slice(0, 3)
    .map((entry) => ({
      tree: TREE_MAP[entry.treeId],
      closeness: closenessLabel(entry.percentage),
    }))
    .sort((a, b) => a.tree.plateNumber.localeCompare(b.tree.plateNumber));
}

type Tagged = Pick<OpportunityListing, "tracks" | "treeIds">;

/** Profession tags decide when a listing has them; older listings only have a field. */
const suits = (op: Tagged, tree: CareerTreeProfile) =>
  op.treeIds?.length ? op.treeIds.includes(tree.id) : op.tracks.includes(tree.parentCluster);

/** Whether a listing suits at least one of the student's three professions. */
export const isOnPath = (op: Tagged, result: QuizResult) =>
  topThree(result).some(({ tree }) => suits(op, tree));

export interface OpportunityExample {
  opportunity: OpportunityListing;
  /** The profession this example stands for, or null when it only fills an empty place. */
  tree: CareerTreeProfile | null;
}

/** Up to three open listings, nearest deadline first: one per profession where there is one. */
export function pickExamples(
  opportunities: readonly OpportunityListing[],
  result: QuizResult,
  today: string
): OpportunityExample[] {
  const open = opportunities
    .filter((op) => !op.isArchived && op.deadline >= today)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const trees = topThree(result).map(({ tree }) => tree);
  const candidates = trees.map((tree) => open.filter((op) => suits(op, tree)));
  const picked = new Map<TreeId, OpportunityListing>();
  const used = new Set<string>();

  // The profession with the fewest choices picks first, so it doesn't lose its only listing
  trees
    .map((tree, i) => ({ tree, options: candidates[i] }))
    .sort((a, b) => a.options.length - b.options.length)
    .forEach(({ tree, options }) => {
      const choice = options.find((op) => !used.has(op.id));
      if (!choice) return;
      picked.set(tree.id, choice);
      used.add(choice.id);
    });

  const examples: OpportunityExample[] = trees.flatMap((tree) => {
    const opportunity = picked.get(tree.id);
    return opportunity ? [{ opportunity, tree }] : [];
  });
  const fillers = open.filter((op) => !used.has(op.id)).map((opportunity) => ({ opportunity, tree: null }));
  return [...examples, ...fillers].slice(0, 3);
}
