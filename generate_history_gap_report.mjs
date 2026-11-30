// Generates the real target breakdown for the "History & Art/Culture Full
// Syllabus" UPSC sectional blueprint (test_blueprints id
// 78e64b04-605b-47a3-b7ba-2b29f0baa932), using the actual buildCells()
// apportionment logic from generate.js and the actual reconciled
// distribution_config.
//
// Uses buildCells() directly rather than generateTest() because
// generateTest() short-circuits to a single generic warning when the
// eligible pool is completely empty (see eligiblePool() early-return) --
// which is the real, current state of the UPSC question bank (0 rows).
// buildCells() needs no pool content for a sectional blueprint (the subject
// comes from blueprint.subjectScope.subject), so it produces the real
// row-by-row target breakdown even before any content exists. Confirmed
// live moments before this run: DB.listQuestions('upsc') returns 0 rows.
//
// Run: node generate_history_gap_report.mjs

import { buildCells } from "./src/lib/generate.js";

const blueprint = {
  examCategory: "upsc",
  patternType: "sectional",
  questionCount: 120,
  subjectScope: { subject: "History" },
  title: "History & Art/Culture Full Syllabus",
};

// Pulled live from distribution_config just before this run.
const config = {
  subjectWeights: { "Polity": 0.1482, "Economy": 0.1731, "History": 0.1635, "Geography": 0.0976, "Current Affairs": 0.1645, "Science & Technology": 0.1058, "Environment & Ecology": 0.1473 },
  difficultyWeights: { "easy": 0.2636, "hard": 0.2107, "medium": 0.5257 },
  questionTypeWeights: { "History": { "mcq": 0.3016, "statement_based": 0.5714, "match_the_following": 0.1270 } },
  subTopicWeights: {
    "History": { "Modern": 0.3765, "Ancient": 0.358, "Medieval": 0.1667, "Painting": 0.0178, "Iconography": 0.0178, "Architecture": 0.0178, "Culture-Other": 0.01, "Music & Dance": 0.0355 },
  },
};

const cells = buildCells({ blueprint, config, pool: [] });

console.log("=== History & Art/Culture Full Syllabus — real drafting targets ===\n");
console.log(`Blueprint target: ${blueprint.questionCount} questions`);
console.log(`Current bank (exam_category='upsc', subject='History'): 0 rows -- every cell below is a full gap.\n`);
console.log(`Total target cells: ${cells.length}\n`);

const sorted = [...cells].sort((a, b) => b.n - a.n);
console.log("n   | difficulty | type                 | sub-topic");
console.log("-".repeat(65));
for (const c of sorted) {
  console.log(`${String(c.n).padStart(3)} | ${c.difficulty.padEnd(10)} | ${String(c.questionType).padEnd(20)} | ${c.subTopic}`);
}
const total = cells.reduce((s, c) => s + c.n, 0);
console.log("-".repeat(65));
console.log(`TOTAL: ${total} (should equal blueprint target: ${blueprint.questionCount})`);

// Roll up by sub-topic alone, and by type alone -- the two views a drafter
// actually plans batches around.
console.log("\n--- Rolled up by sub-topic ---");
const bySubTopic = {};
for (const c of cells) bySubTopic[c.subTopic] = (bySubTopic[c.subTopic] || 0) + c.n;
for (const [k, v] of Object.entries(bySubTopic).sort((a, b) => b[1] - a[1])) console.log(`${String(v).padStart(3)}  ${k}`);

console.log("\n--- Rolled up by question_type ---");
const byType = {};
for (const c of cells) byType[c.questionType] = (byType[c.questionType] || 0) + c.n;
for (const [k, v] of Object.entries(byType).sort((a, b) => b[1] - a[1])) console.log(`${String(v).padStart(3)}  ${k}`);

console.log("\n--- Rolled up by difficulty ---");
const byDiff = {};
for (const c of cells) byDiff[c.difficulty] = (byDiff[c.difficulty] || 0) + c.n;
for (const [k, v] of Object.entries(byDiff).sort((a, b) => b[1] - a[1])) console.log(`${String(v).padStart(3)}  ${k}`);
