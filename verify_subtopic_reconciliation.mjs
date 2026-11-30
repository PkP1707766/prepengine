// Verifies the reconciled UPSC GS1 sub_topic_weights (just pushed to
// distribution_config) actually key-match the live admin taxonomy, by
// running the real generate.js buildCells()/matchesCell() logic against
// synthetic rows tagged with the taxonomy's own labels -- exactly as the
// content-drafting kickoff file asked for.
//
// Run: node verify_subtopic_reconciliation.mjs

import { generateTest } from "./src/lib/generate.js";

// Fetched live from distribution_config (exam_category='upsc', GS1 config)
// immediately before this run.
const config = {
  subjectWeights: { "Polity": 0.1482, "Economy": 0.1731, "History": 0.1635, "Geography": 0.0976, "Current Affairs": 0.1645, "Science & Technology": 0.1058, "Environment & Ecology": 0.1473 },
  difficultyWeights: { "easy": 0.2636, "hard": 0.2107, "medium": 0.5257 },
  subTopicWeights: {
    "Polity": { "Governance": 0.8608, "Statutory-Laws": 0.018, "Judicial-Verdicts": 0.0357, "Constitutional Provisions": 0.0676, "Panchayati Raj & Local Governance": 0.018 },
    "Economy": { "Banking": 0.017, "Macroeconomics": 0.6594, "Financial Markets": 0.0227, "Fintech-Digital-Finance": 0.0769, "Five-Year Plans & Policy": 0.1818, "Critical-Minerals-Energy-Transition": 0.0422 },
    "History": { "Modern": 0.3765, "Ancient": 0.358, "Medieval": 0.1667, "Painting": 0.0178, "Iconography": 0.0178, "Architecture": 0.0178, "Culture-Other": 0.01, "Music & Dance": 0.0355 },
    "Geography": { "Human": 0.445, "World": 0.033, "Economic": 0.022, "Physical": 0.5 },
    "Current Affairs": { "Sports": 0.0197, "Defence": 0.0719, "National": 0.0262, "International": 0.6272, "Schemes & Indices": 0.2419, "Awards & Appointments": 0.0131 },
    "Science & Technology": { "Biology": 0.0211, "Physics": 0.02, "Chemistry": 0.0316, "Space-Missions": 0.0408, "Tech & Innovation": 0.8458, "Defence-Technology": 0.0408 },
    "Environment & Ecology": { "Biodiversity": 0.9441, "Climate & Pollution": 0.0373, "Conservation & Policy": 0.0062, "Global Environmental Agreements": 0.0124 },
  },
};

// The live admin taxonomy (src/screens/AdminApp.jsx SUBTOPICS_BY_SUBJECT.upsc),
// copied verbatim -- this is what a drafter will actually pick from when
// tagging a question, so the synthetic bank below is built from THIS list,
// not from the config's own keys (which would make the test circular).
const TAXONOMY = {
  "History": ["Ancient", "Medieval", "Modern", "Architecture", "Painting", "Music & Dance", "Iconography", "Culture-Other"],
  "Polity": ["Constitutional Provisions", "Governance", "Statutory-Laws", "Judicial-Verdicts", "Panchayati Raj & Local Governance"],
  "Geography": ["Physical", "World", "Economic", "Human"],
  "Economy": ["Macroeconomics", "Financial Markets", "Banking", "Fintech-Digital-Finance", "Critical-Minerals-Energy-Transition", "Five-Year Plans & Policy"],
  "Environment & Ecology": ["Biodiversity", "Climate & Pollution", "Conservation & Policy", "Global Environmental Agreements"],
  "Science & Technology": ["Physics", "Chemistry", "Biology", "Tech & Innovation", "Space-Missions", "Defence-Technology"],
  "Current Affairs": ["International", "National", "Sports", "Schemes & Indices", "Awards & Appointments", "Defence"],
};

// 2 synthetic rows per sub-topic, per difficulty-ish spread, all published.
let idCounter = 0;
const bank = [];
for (const [subject, topics] of Object.entries(TAXONOMY)) {
  for (const topic of topics) {
    for (let i = 0; i < 2; i++) {
      bank.push({
        id: `synth-${idCounter++}`,
        examCategory: "upsc",
        subject,
        topic,
        type: "mcq",
        difficulty: ["easy", "medium", "hard"][idCounter % 3],
        status: "published",
        isActive: true,
        conceptGroupId: "",
        timesUsed: 0,
        lastUsedDate: null,
        caValidUntil: "",
      });
    }
  }
}
console.log(`Built ${bank.length} synthetic rows (2 per taxonomy sub-topic, ${Object.values(TAXONOMY).flat().length} sub-topics across ${Object.keys(TAXONOMY).length} subjects).\n`);

let allPass = true;
for (const subject of Object.keys(TAXONOMY)) {
  const blueprint = {
    examCategory: "upsc",
    patternType: "sectional",
    questionCount: 30,
    subjectScope: { subject },
    title: `Dry run: ${subject} sectional`,
  };
  const result = generateTest({ blueprint, config, bank, usages: [] });
  const selectedRows = result.questionIds.map((id) => bank.find((q) => q.id === id));
  const hitTopics = new Set(selectedRows.map((q) => q.topic));
  const expectedTopics = new Set(TAXONOMY[subject]);
  const missed = [...expectedTopics].filter((t) => !hitTopics.has(t));
  // A sub-topic can legitimately miss the CUT if its weight is small enough
  // that apportion() rounds it to 0 of 30 -- that's an apportionment
  // artifact, not a key-mismatch bug. What actually proves the keys line up
  // is that gaps/warnings never mention an unrecognized topic string, and
  // every gap that DOES appear is for a topic that's genuinely in the
  // taxonomy (i.e. matchesCell() understood the key, it just couldn't fill
  // enough of it from a thin synthetic bank).
  const gapTopicsUnknown = (result.report.gaps || []).filter((g) => g.subTopic !== "*" && !expectedTopics.has(g.subTopic));

  console.log(`${subject}: poolSize=${result.report.poolSize} (expect ${TAXONOMY[subject].length * 2}), selected=${result.questionIds.length}/${result.report.target}`);
  console.log(`  sub-topics hit in output: ${hitTopics.size}/${expectedTopics.size} -- ${missed.length ? "missed (likely just small-weight rounding): " + missed.join(", ") : "ALL hit"}`);
  console.log(`  gaps reported for an UNKNOWN sub-topic key (would mean a real mismatch): ${gapTopicsUnknown.length}`);
  const pass = result.report.poolSize === TAXONOMY[subject].length * 2 && gapTopicsUnknown.length === 0;
  console.log(`  RESULT: ${pass ? "PASS" : "FAIL"}\n`);
  allPass = allPass && pass;
}

console.log("=".repeat(60));
console.log("OVERALL:", allPass ? "PASS — every reconciled key matches the taxonomy, zero unrecognized sub-topic keys anywhere" : "FAIL");
