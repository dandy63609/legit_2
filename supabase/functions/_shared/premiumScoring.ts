/**
 * Scoring of the Premium test. Used by the website and by the premium-result function, so it must
 * not import anything. Formulas follow the team's document "Bank Soal dan Skoring Tes Lanjutan" and
 * section 2 of prd-paid-tiers.
 */
export const PREMIUM_SCORING_VERSION = "premium-1-draft";

export const WORK_VALUES = ["UANG", "STAB", "DAMP", "SEIMB", "PRES"] as const;
export type WorkValue = (typeof WORK_VALUES)[number];

/** The ten pairs of question "Work values", in the order they are asked. */
export const VALUE_PAIRS: readonly (readonly [WorkValue, WorkValue])[] = [
  ["UANG", "STAB"],
  ["DAMP", "UANG"],
  ["SEIMB", "PRES"],
  ["STAB", "DAMP"],
  ["PRES", "UANG"],
  ["SEIMB", "DAMP"],
  ["STAB", "PRES"],
  ["UANG", "SEIMB"],
  ["DAMP", "PRES"],
  ["SEIMB", "STAB"],
];

/** How typical each work value is in a profession, 1 to 5, in the order of WORK_VALUES. */
const VALUE_PROFILES: Record<string, readonly number[]> = {
  jati: [4, 2, 3, 2, 4],
  ulin: [3, 5, 4, 2, 4],
  trembesi: [3, 5, 4, 3, 5],
  bakau: [1, 2, 5, 2, 3],
  mahoni: [5, 3, 1, 1, 5],
  mangga: [4, 4, 2, 4, 3],
  cemara: [4, 4, 2, 4, 3],
  pinus: [2, 5, 4, 4, 2],
  kenari: [2, 4, 4, 4, 3],
  kayu_manis: [2, 5, 4, 1, 3],
  kelapa: [3, 4, 3, 2, 5],
  ketapang: [3, 3, 4, 4, 3],
  gaharu: [5, 2, 2, 2, 4],
  flamboyan: [4, 3, 2, 3, 4],
  karet: [5, 4, 1, 3, 3],
  cendana: [4, 5, 2, 4, 3],
};

export const isTreeId = (id: string) => Object.hasOwn(VALUE_PROFILES, id);

export const TASKS = 8;
export const TRUTHS = 3;
export const QUESTIONS = 5;
export const BRANCHES = 4;
/** Three statements for each aspect, in this order. A tie for the lowest goes to the earlier one. */
export const ASPECTS = ["knowledge", "experience", "confidence"] as const;
export type Aspect = (typeof ASPECTS)[number];
export type Stage = "seed" | "sprout" | "sapling" | "fruiting";

/**
 * Raw answers by question key:
 * T-{tree}-{0..7} 1..5, V-{0..9} a work value, R-{tree}-{0..2} 0..2,
 * S-{tree}-{0..4} a branch 0..3, K-{tree}-{0..8} 1..5.
 */
export type PremiumAnswers = Record<string, number | string>;

const keys = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => `${prefix}-${i}`);
export const taskKeys = (tree: string) => keys(`T-${tree}`, TASKS);
export const valueKeys = () => keys("V", VALUE_PAIRS.length);
export const truthKeys = (tree: string) => keys(`R-${tree}`, TRUTHS);
export const branchKeys = (tree: string) => keys(`S-${tree}`, QUESTIONS);
export const readinessKeys = (tree: string) => keys(`K-${tree}`, ASPECTS.length * 3);

/** Everything needed to choose one of the three professions. */
export const choosingKeys = (trees: readonly string[]) => [
  ...trees.flatMap(taskKeys),
  ...valueKeys(),
  ...trees.flatMap(truthKeys),
];
/** Everything asked about the chosen profession. */
export const deepeningKeys = (tree: string) => [...branchKeys(tree), ...readinessKeys(tree)];

const RANGES: Record<string, [number, number]> = { T: [1, 5], R: [0, 2], S: [0, 3], K: [1, 5] };

function isValid(key: string, value: unknown): value is number | string {
  if (key.startsWith("V-")) {
    return VALUE_PAIRS[Number(key.slice(2))]?.includes(value as WorkValue) ?? false;
  }
  const range = RANGES[key[0]];
  return Boolean(range) && Number.isInteger(value) && Number(value) >= range[0] && Number(value) <= range[1];
}

/** The answers to `wanted`, or null when one is missing or impossible. */
export function pickAnswers(raw: Record<string, unknown>, wanted: readonly string[]): PremiumAnswers | null {
  const picked: PremiumAnswers = {};
  for (const key of wanted) {
    const value = raw[key];
    if (!isValid(key, value)) return null;
    picked[key] = value;
  }
  return picked;
}

export interface TreeScore {
  treeId: string;
  tasks: number;
  values: number;
  truths: number;
  final: number;
}

export interface PremiumResult {
  treeId: string;
  /** The three professions, best first. */
  trees: TreeScore[];
  /** Pairs won by each work value, 0 to 4. */
  valueWins: Record<WorkValue, number>;
  /** Groups of three values that beat each other in a circle, 0 to 5. */
  valueCycles: number;
  /** How often each of the four branches was chosen, 0 to 5. */
  branches: number[];
  /** Averages, 1 to 5. */
  readiness: Record<Aspect, number> & { total: number };
  weakest: Aspect;
  stage: Stage;
}

const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);
const numbers = (answers: PremiumAnswers, list: string[]) => list.map((key) => Number(answers[key]));

function winsOf(answers: PremiumAnswers): Record<WorkValue, number> {
  const wins: Record<WorkValue, number> = { UANG: 0, STAB: 0, DAMP: 0, SEIMB: 0, PRES: 0 };
  for (const key of valueKeys()) wins[answers[key] as WorkValue] += 1;
  return wins;
}

/** In a round robin of five, circular threes = 10 - sum of wins * (wins - 1) / 2. */
const cyclesOf = (wins: Record<WorkValue, number>) =>
  10 - sum(WORK_VALUES.map((v) => (wins[v] * (wins[v] - 1)) / 2));

/** 50 + 50 x Pearson's r between the student's wins and the profession's profile. */
function valueFit(wins: Record<WorkValue, number>, tree: string): number {
  const profile = VALUE_PROFILES[tree];
  const mean = sum(profile) / profile.length;
  const a = WORK_VALUES.map((v) => wins[v] - 2);
  const b = profile.map((n) => n - mean);
  const spread = Math.sqrt(sum(a.map((n) => n * n)) * sum(b.map((n) => n * n)));
  const r = spread > 0 ? sum(a.map((n, i) => n * b[i])) / spread : 0;
  return Math.round(50 + 50 * r);
}

/**
 * Scores the three professions, best first. `trees` must be in the free test's order, which settles
 * a tie that the task score can't. Tasks count half, values and hard truths a quarter each.
 */
export function scoreTrees(trees: readonly string[], answers: PremiumAnswers): TreeScore[] {
  const wins = winsOf(answers);
  return trees
    .map((treeId) => {
      const tasks = ((sum(numbers(answers, taskKeys(treeId))) / TASKS - 1) / 4) * 100;
      const values = valueFit(wins, treeId);
      const truths = Math.round((sum(numbers(answers, truthKeys(treeId))) / (TRUTHS * 2)) * 100);
      const final = Math.round(0.5 * tasks + 0.25 * values + 0.25 * truths);
      return { exactTasks: tasks, score: { treeId, tasks: Math.round(tasks), values, truths, final } };
    })
    .sort((a, b) => b.score.final - a.score.final || b.exactTasks - a.exactTasks)
    .map(({ score }) => score);
}

/** The full result, or null when an answer is missing. */
export function scorePremium(trees: readonly string[], raw: Record<string, unknown>) {
  const choosing = pickAnswers(raw, choosingKeys(trees));
  if (!choosing) return null;
  const scores = scoreTrees(trees, choosing);
  const { treeId } = scores[0];
  const deepening = pickAnswers(raw, deepeningKeys(treeId));
  if (!deepening) return null;

  const branches = Array.from({ length: BRANCHES }, () => 0);
  for (const branch of numbers(deepening, branchKeys(treeId))) branches[branch] += 1;

  const statements = numbers(deepening, readinessKeys(treeId));
  const [knowledge, experience, confidence] = ASPECTS.map((_, i) => sum(statements.slice(i * 3, i * 3 + 3)) / 3);
  const total = sum(statements) / statements.length;
  const readiness = { knowledge, experience, confidence, total };
  const weakest = ASPECTS.reduce((low, aspect) => (readiness[aspect] < readiness[low] ? aspect : low));
  const stage: Stage = total < 2.5 ? "seed" : total < 3.5 ? "sprout" : total < 4.2 ? "sapling" : "fruiting";

  const valueWins = winsOf(choosing);
  const result: PremiumResult = {
    treeId,
    trees: scores,
    valueWins,
    valueCycles: cyclesOf(valueWins),
    branches,
    readiness,
    weakest,
    stage,
  };
  return { result, answers: { ...choosing, ...deepening } };
}
