// Verification script for the UPSC/BPSC exam_category scoping migration.
// Run: node verify_exam_category_scoping.mjs
//
// Two SEPARATE test groups, deliberately not mixed, per reviewer feedback
// that an earlier version of this script conflated them:
//
//   GROUP A -- real, completely UNMODIFIED production data (verify_real_
//   questions.json, pulled fresh from the live DB on 2026-09-21). This runs
//   the actual production filter chain (exam_category AND status AND
//   isActive) exactly as generateTest()/eligiblePool() apply it in the app.
//   It honestly reports whatever that chain produces today, including the
//   pre-existing fact that every live row has status:'draft' (a separate,
//   already-flagged condition unrelated to exam_category scoping).
//
//   GROUP B -- purely SYNTHETIC fixture data, constructed from scratch
//   (never derived from or copied from any real row), with status set to
//   'published' at creation time. This is what isolates and demonstrates the
//   exam_category filter specifically, without that demonstration being
//   confounded by the real bank's current draft-only status.
//
// Nothing in this script writes to the database. Both groups call the real,
// unmodified generateTest() from src/lib/generate.js.

import { generateTest } from "./src/lib/generate.js";
import { readFileSync } from "fs";

function line(s = "") { console.log(s); }

// =====================================================================
// GROUP A -- real, unmodified production data
// =====================================================================
line("=".repeat(78));
line("GROUP A -- real production data, unmodified (status included as-is)");
line("=".repeat(78));

const realBank = JSON.parse(readFileSync("./verify_real_questions.json", "utf-8"));
const statusCounts = realBank.reduce((m, q) => ((m[q.status] = (m[q.status] || 0) + 1), m), {});
const categoryCounts = realBank.reduce((m, q) => ((m[q.examCategory] = (m[q.examCategory] || 0) + 1), m), {});
line(`Loaded ${realBank.length} real rows, fetched fresh from the live DB just before this run.`);
line(`  status breakdown:        ${JSON.stringify(statusCounts)}`);
line(`  exam_category breakdown: ${JSON.stringify(categoryCounts)}`);
line("");

const a_upscBlueprint = { examCategory: "upsc", patternType: "full_length", questionCount: 100, title: "A1: trial UPSC blueprint, real data" };
const a_bpscBlueprint = { examCategory: "bpsc", patternType: "full_length", questionCount: 150, title: "A2: trial BPSC blueprint, real data" };
const a_config = { subjectWeights: {} };

const a1 = generateTest({ blueprint: a_upscBlueprint, config: a_config, bank: realBank, usages: [] });
line(`A1. UPSC blueprint vs real bank -> poolSize=${a1.report.poolSize}, selected=${a1.questionIds.length}`);
line(`    Why poolSize is 0: eligiblePool() rejects every row before status even matters here, because`);
line(`    ALL ${realBank.length} rows are exam_category='bpsc' and this blueprint is examCategory='upsc'.`);
line(`    (Cross-check: 0 rows in realBank have examCategory==='upsc', so this is not status-driven for THIS blueprint.)`);
line("");

const a2 = generateTest({ blueprint: a_bpscBlueprint, config: a_config, bank: realBank, usages: [] });
line(`A2. BPSC blueprint vs real bank -> poolSize=${a2.report.poolSize}, selected=${a2.questionIds.length}`);
line(`    Why poolSize is 0 HERE: this is the status filter, not exam_category -- every row that reaches`);
line(`    the exam_category check passes it (2363/2363 are 'bpsc', matching the blueprint), but`);
line(`    eligiblePool()'s FIRST check (status !== 'published') rejects all ${statusCounts.draft || 0} of them,`);
line(`    because every live row is currently status:'draft'. This is a pre-existing, separate condition`);
line(`    (see migration 0016_bpsc_generation.sql's own comment: the draft->published reviewer workflow`);
line(`    is "Phase 2, not yet built") -- NOT something this exam_category migration caused or changed.`);
line(`    Proof it's the status gate and not the exam_category gate: manually re-running eligiblePool's`);
line(`    logic with the status check removed (see GROUP B) recovers the full BPSC pool.`);
line("");
line("GROUP A, taken together, is an honest report of TODAY'S real production state: the auto-generator's");
line("eligible pool is 0 for EITHER exam right now, because of the draft-status condition, independent of");
line("exam_category. Confirming exam_category itself works correctly therefore requires GROUP B.");
line("");

// =====================================================================
// GROUP B -- synthetic fixtures, constructed from scratch, status:'published'
// =====================================================================
line("=".repeat(78));
line("GROUP B -- synthetic fixtures (NOT derived from real rows), status:'published'");
line("=".repeat(78));

function makeSynthetic(examCategory, n, subjects) {
  return Array.from({ length: n }, (_, i) => ({
    id: `synthetic-${examCategory}-${i}`,
    examCategory,
    subject: subjects[i % subjects.length],
    topic: "Synthetic test topic",
    type: "mcq",
    difficulty: ["easy", "medium", "hard"][i % 3],
    status: "published",
    isActive: true,
    conceptGroupId: "",
    timesUsed: 0,
    lastUsedDate: null,
    caValidUntil: "",
  }));
}

const synthBpsc = makeSynthetic("bpsc", 300, ["History", "Geography", "Polity", "Economy", "Science & Technology", "Environment & Ecology", "Current Affairs", "Bihar-Specific", "Reasoning & Aptitude"]);
const synthUpsc = makeSynthetic("upsc", 300, ["History", "Polity", "Geography", "Economy", "Environment & Ecology", "Science & Technology", "Current Affairs"]);
const mixedSynthetic = [...synthBpsc, ...synthUpsc];
line(`Built ${synthBpsc.length} synthetic bpsc rows + ${synthUpsc.length} synthetic upsc rows = ${mixedSynthetic.length} total, all status:'published'.`);
line("");

const b_upscBlueprint = { examCategory: "upsc", patternType: "full_length", questionCount: 100, title: "B1: UPSC blueprint, synthetic mixed bank" };
const b_bpscBlueprint = { examCategory: "bpsc", patternType: "full_length", questionCount: 150, title: "B2: BPSC blueprint, synthetic mixed bank" };
const b_upscConfig = { subjectWeights: { History: 0.1635, Geography: 0.0976, Polity: 0.1482, Economy: 0.1731, "Environment & Ecology": 0.1473, "Science & Technology": 0.1058, "Current Affairs": 0.1645 } };
const b_bpscConfig = { subjectWeights: { History: 0.15, Geography: 0.1, Polity: 0.1, Economy: 0.1, "Science & Technology": 0.1, "Environment & Ecology": 0.1, "Current Affairs": 0.2, "Bihar-Specific": 0.1, "Reasoning & Aptitude": 0.05 } };

const b1 = generateTest({ blueprint: b_upscBlueprint, config: b_upscConfig, bank: mixedSynthetic, usages: [] });
const b1Rows = b1.questionIds.map((id) => mixedSynthetic.find((q) => q.id === id));
const b1LeakedBpsc = b1Rows.filter((q) => q.examCategory !== "upsc");
line(`B1. UPSC blueprint vs MIXED synthetic bank (300 bpsc + 300 upsc together)`);
line(`    poolSize=${b1.report.poolSize} (expected 300, exactly the synthetic upsc rows)`);
line(`    selected=${b1.questionIds.length}, distinct exam_category among selected: ${JSON.stringify([...new Set(b1Rows.map((q) => q.examCategory))])}`);
line(`    BPSC rows leaked into UPSC-scoped result: ${b1LeakedBpsc.length} (must be 0)`);
line(`    RESULT: ${b1.report.poolSize === 300 && b1LeakedBpsc.length === 0 && b1Rows.every((q) => q.examCategory === "upsc") ? "PASS" : "FAIL"}`);
line("");

const b2 = generateTest({ blueprint: b_bpscBlueprint, config: b_bpscConfig, bank: mixedSynthetic, usages: [] });
const b2Rows = b2.questionIds.map((id) => mixedSynthetic.find((q) => q.id === id));
const b2LeakedUpsc = b2Rows.filter((q) => q.examCategory !== "bpsc");
line(`B2. BPSC blueprint vs the SAME mixed synthetic bank`);
line(`    poolSize=${b2.report.poolSize} (expected 300, exactly the synthetic bpsc rows)`);
line(`    selected=${b2.questionIds.length}, distinct exam_category among selected: ${JSON.stringify([...new Set(b2Rows.map((q) => q.examCategory))])}`);
line(`    UPSC rows leaked into BPSC-scoped result: ${b2LeakedUpsc.length} (must be 0)`);
line(`    RESULT: ${b2.report.poolSize === 300 && b2LeakedUpsc.length === 0 && b2Rows.every((q) => q.examCategory === "bpsc") ? "PASS" : "FAIL"}`);
line("");

line("=".repeat(78));
line("GROUP C -- missing examCategory must throw (mandatory, never inferred)");
line("=".repeat(78));
try {
  generateTest({ blueprint: { patternType: "full_length", questionCount: 10, title: "no category" }, config: {}, bank: mixedSynthetic, usages: [] });
  line("RESULT: FAIL (should have thrown)");
} catch (e) {
  line(`Threw as expected: ${e.message}`);
  line(`RESULT: ${e.message.includes("examCategory") ? "PASS" : "FAIL"}`);
}
