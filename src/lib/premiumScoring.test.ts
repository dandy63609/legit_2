import assert from "node:assert/strict";
import { PREMIUM_BANK } from "../data/premium/bank";
import { CAREER_TREES } from "../data/trees";
import { branchOrder, mixedTasks } from "./premium";
import { doubtsOf, rankedBranches, semesterPlan } from "./premiumReport";
import {
  choosingKeys,
  deepeningKeys,
  readinessKeys,
  scorePremium,
  scoreTrees,
  VALUE_PAIRS,
  type PremiumAnswers,
  type WorkValue,
} from "../../supabase/functions/_shared/premiumScoring";

// The bank is complete and every text exists in both languages
for (const { id } of CAREER_TREES) {
  const p = PREMIUM_BANK[id];
  assert.deepEqual(
    [p.tasks.length, p.truths.length, p.branches.length, p.questions.length, ...p.questions.map((q) => q.options.length)],
    [8, 3, 4, 5, 4, 4, 4, 4, 4],
    id
  );
  for (const text of [
    ...p.tasks,
    ...p.truths,
    ...p.branches.flatMap((b) => [b.name, b.about, b.nextStep]),
    ...p.questions.flatMap((q) => [q.prompt, ...q.options]),
  ]) {
    assert.ok(text.id.trim() && text.en.trim(), id);
  }
}
const tasks = CAREER_TREES.flatMap(({ id }) => PREMIUM_BANK[id].tasks.map((t) => t.id));
assert.equal(new Set(tasks).size, 128, "no task may appear twice");

const list = (prefix: string, values: number[]): PremiumAnswers =>
  Object.fromEntries(values.map((v, i) => [`${prefix}-${i}`, v]));
const values = (picks: WorkValue[]): PremiumAnswers => Object.fromEntries(picks.map((v, i) => [`V-${i}`, v]));

// Rani, the worked example in the scoring document, with the plan's task averages of 4.0 and 3.5
const trees = ["jati", "bakau", "ulin"];
const rani = {
  ...list("T-jati", [4, 4, 4, 4, 4, 4, 4, 4]),
  ...list("T-bakau", [4, 3, 4, 3, 4, 3, 4, 3]),
  ...list("T-ulin", [1, 1, 1, 1, 1, 1, 1, 1]),
  ...values(["UANG", "DAMP", "PRES", "DAMP", "PRES", "DAMP", "PRES", "UANG", "DAMP", "STAB"]),
  ...list("R-jati", [1, 2, 2]),
  ...list("R-bakau", [0, 2, 1]),
  ...list("R-ulin", [0, 0, 0]),
  ...list("S-jati", [0, 0, 3, 0, 1]),
  ...list("K-jati", [4, 3, 3, 2, 3, 2, 4, 2, 3]),
};
assert.equal(choosingKeys(trees).length + deepeningKeys("jati").length, 57);

const scored = scorePremium(trees, { ...rani, junk: "x", "S-bakau-0": 1 });
assert.ok(scored);
const { result, answers } = scored;
assert.deepEqual(result.trees.slice(0, 2), [
  { treeId: "jati", tasks: 75, values: 82, truths: 83, final: 79 },
  { treeId: "bakau", tasks: 63, values: 86, truths: 50, final: 65 },
]);
assert.deepEqual(result.valueWins, { UANG: 2, STAB: 1, DAMP: 4, SEIMB: 0, PRES: 3 });
assert.equal(result.valueCycles, 0);
assert.deepEqual(result.branches, [3, 1, 0, 1]);
assert.equal(result.weakest, "experience");
assert.equal(result.stage, "sprout");
assert.equal(result.readiness.total.toFixed(1), "2.9");
assert.equal(Object.keys(answers).length, 57, "only real answers are kept");

// The document's example of values that go round in a circle: UANG > STAB > PRES > UANG
const circle = values(["UANG", "UANG", "PRES", "STAB", "PRES", "DAMP", "STAB", "UANG", "PRES", "STAB"]);
const onlyJati = { ...rani, ...list("T-bakau", [1, 1, 1, 1, 1, 1, 1, 1]) };
const cycles = (pairs: PremiumAnswers) => scorePremium(trees, { ...onlyJati, ...pairs })!.result.valueCycles;
/** Counts circles one by one, to check the short formula. */
const count = (a: PremiumAnswers) => {
  const beats = new Set(VALUE_PAIRS.map((p, i) => `${a[`V-${i}`]}>${p.find((v) => v !== a[`V-${i}`])}`));
  const v = ["UANG", "STAB", "DAMP", "SEIMB", "PRES"];
  let circles = 0;
  for (const x of v) for (const y of v) for (const z of v)
    if (beats.has(`${x}>${y}`) && beats.has(`${y}>${z}`) && beats.has(`${z}>${x}`)) circles += 1;
  return circles / 3;
};
assert.ok(cycles(circle) >= 1);
for (let bits = 0; bits < 1024; bits += 1) {
  const pairs = values(VALUE_PAIRS.map((p, i) => p[(bits >> i) & 1]));
  assert.equal(cycles(pairs), count(pairs));
}

// Ties: equal totals go to the free test's order, unless the tasks differ
const flat = (order: string[]) => ({
  ...Object.fromEntries(choosingKeys(order).map((k) => [k, k[0] === "T" ? 3 : 1])),
  ...values(VALUE_PAIRS.map((p) => p[0])),
});
for (const order of [["mangga", "cemara", "jati"], ["cemara", "mangga", "jati"]]) {
  const [a, b] = scoreTrees(order, flat(order)).filter((s) => s.treeId !== "jati");
  assert.equal(a.final, b.final);
  assert.equal(a.treeId, order[0]);
}
// Same total, but cemara scores higher on tasks and lower on hard truths: cemara wins
const uneven = {
  ...flat(["mangga", "cemara", "jati"]),
  "T-cemara-0": 4,
  "T-cemara-1": 4,
  "T-cemara-2": 4,
  "R-cemara-0": 0,
};
const [first, second] = scoreTrees(["mangga", "cemara", "jati"], uneven).filter((s) => s.treeId !== "jati");
assert.equal(first.final, second.final);
assert.equal(first.treeId, "cemara");

// Stage limits, and incomplete or impossible answers
const stageFor = (n: number[]) => scorePremium(trees, { ...rani, ...list("K-jati", n) })!.result.stage;
assert.equal(stageFor([2, 2, 2, 2, 2, 3, 3, 3, 3]), "seed"); // 22 / 9 = 2.44
assert.equal(stageFor([3, 3, 3, 3, 3, 4, 4, 4, 4]), "sprout"); // 31 / 9 = 3.44
assert.equal(stageFor([4, 4, 4, 4, 4, 4, 4, 4, 5]), "sapling"); // 37 / 9 = 4.11
assert.equal(stageFor([4, 4, 4, 4, 4, 4, 4, 5, 5]), "fruiting"); // 38 / 9 = 4.22
for (const bad of [{ "T-jati-0": 6 }, { "T-jati-0": "4" }, { "V-0": "PRES" }, { "R-ulin-2": undefined }, { "S-jati-4": 4 }]) {
  assert.equal(scorePremium(trees, { ...rani, ...bad }), null);
}
assert.equal(readinessKeys("jati").length, 9);

// The report for Rani
assert.deepEqual(rankedBranches("jati", result.branches).map((b) => b.share), [60, 20, 20, 0]);
assert.deepEqual(doubtsOf("jati", answers).map((d) => d.text.id), [PREMIUM_BANK.jati.truths[0].id]);
const jati = { ...result, treeId: "jati" as const };
const plan = semesterPlan(jati, answers, "id");
assert.equal(plan.length, 4);
assert.equal(plan[0], PREMIUM_BANK.jati.branches[0].nextStep.id);
assert.match(plan[1], /calon advokat litigasi: satu lomba/);
assert.match(plan[2], /^Tanyakan ke praktisi advokat litigasi .*Sering lembur/);
assert.match(plan[3], /^Gunakan nilai utamamu \(Dampak sosial\)/);
const lowFit = { ...jati, trees: [{ ...jati.trees[0], values: 54 }, ...jati.trees.slice(1)] };
assert.match(semesterPlan(lowFit, answers, "id")[3], /kurang khas/);
assert.equal(semesterPlan(jati, { ...answers, "R-jati-0": 2 }, "id").length, 3);

// Tasks are mixed evenly, and branches aren't always shown in the same order
for (const { id, neighbors } of CAREER_TREES) {
  const mixed = mixedTasks([id, ...neighbors]);
  assert.equal(new Set(mixed.map((t) => t.key)).size, 24);
  for (let i = 0; i < 24; i += 3) assert.equal(new Set(mixed.slice(i, i + 3).map((t) => t.tree)).size, 3);
}
const orders = CAREER_TREES.flatMap(({ id }) => [0, 1, 2, 3, 4].map((q) => branchOrder(`S-${id}-${q}`)));
for (let place = 0; place < 4; place += 1) {
  const firsts = orders.filter((order) => order[place] === 0).length;
  assert.ok(firsts >= 10 && firsts <= 30, `branch 1 is in place ${place + 1} ${firsts} of 80 times`);
}

console.log("PREMIUM_PASS");
