import assert from "node:assert/strict";
import { SAMPLE_RESULT } from "../data/sampleResult";
import type { OpportunityListing } from "../types/legit";
import { closenessLabel, isOnPath, pickExamples, topThree } from "./topThree";

assert.deepEqual(
  [100, 85, 84, 75, 74, 0].map((n) => closenessLabel(n).en),
  ["Very close", "Very close", "Close", "Close", "Fairly close", "Fairly close"]
);

// Scored kenari 79, trembesi 74, bakau 73; shown in tree-number order instead
const three = topThree(SAMPLE_RESULT);
assert.deepEqual(three.map((e) => e.tree.id), ["trembesi", "bakau", "kenari"]);
assert.deepEqual(three.map((e) => e.closeness.en), ["Fairly close", "Fairly close", "Close"]);
assert.equal(SAMPLE_RESULT.ranking[0].treeId, "kenari", "the stored ranking must not be reordered");

const op = (id: string, over: Partial<OpportunityListing>): OpportunityListing => ({
  id,
  title: { id, en: id },
  summary: { id, en: id },
  organizer: "",
  category: "event",
  tracks: ["notaris"],
  deadline: "2027-02-01",
  sourceType: "website",
  sourceHandle: "",
  registrationUrl: "",
  isArchived: false,
  createdAt: "",
  ...over,
});
const pick = (list: OpportunityListing[]) =>
  pickExamples(list, SAMPLE_RESULT, "2027-01-01").map((e) => `${e.opportunity.id}:${e.tree?.id ?? "-"}`);

assert.deepEqual(
  pick([
    op("both", { treeIds: ["trembesi", "bakau"], deadline: "2027-01-02" }),
    op("onlyTrembesi", { treeIds: ["trembesi"] }),
    op("research", { tracks: ["akademisi"] }),
    op("closed", { treeIds: ["bakau"], deadline: "2026-12-31" }),
  ]),
  ["onlyTrembesi:trembesi", "both:bakau", "research:kenari"],
  "a profession keeps its only listing"
);
assert.deepEqual(pick([op("a", {}), op("b", { treeIds: ["kenari"] })]), ["b:kenari", "a:-"]);
assert.deepEqual(pick([]), []);

assert.equal(isOnPath(op("x", { tracks: ["akademisi"] }), SAMPLE_RESULT), true);
assert.equal(isOnPath(op("x", { tracks: ["akademisi"], treeIds: ["jati"] }), SAMPLE_RESULT), false);

console.log("TOP_THREE_PASS");
