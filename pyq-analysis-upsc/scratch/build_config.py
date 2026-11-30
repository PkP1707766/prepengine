import csv, os, json
from collections import Counter, defaultdict

OUT = r"C:\Users\Pk\prepengine\pyq-analysis-upsc"
CANON = ["History", "Geography", "Polity", "Economy", "Environment & Ecology", "Science & Technology", "Current Affairs"]

rows = list(csv.DictReader(open(os.path.join(OUT, "upsc_gs1_combined_2015-2026.csv"), encoding="utf-8")))
years = sorted(set(r["year"] for r in rows), key=int)
weight_map = {y: i+1 for i, y in enumerate(years)}
total_weight = sum(weight_map.values())

subject_weights = {}
for s in CANON:
    year_pcts = []
    for y in years:
        year_total = sum(1 for r in rows if r["year"] == y)
        year_subj = sum(1 for r in rows if r["year"] == y and r["subject"] == s)
        year_pcts.append((y, year_subj/year_total))
    w = sum(weight_map[y]*p for y, p in year_pcts) / total_weight
    subject_weights[s] = round(w, 4)

# normalize to sum exactly 1.0
s_sum = sum(subject_weights.values())
subject_weights = {k: round(v/s_sum, 4) for k, v in subject_weights.items()}

# sub-topic weights nested per subject (flat pooled across years, since decoder subtopics are year-specific hot-topics not stable buckets)
subtopic_weights = {}
for s in CANON:
    c = Counter(r["sub_topic"] for r in rows if r["subject"] == s)
    total = sum(c.values())
    subtopic_weights[s] = {k: round(v/total, 4) for k, v in c.most_common()}

# difficulty weights nested per subject
diff_norm = {"EASY":"easy","MED":"medium","MEDIUM":"medium","HARD":"hard","MED-HARD":"medium","EASY-MED":"easy","MIXED":"medium"}
difficulty_weights = {}
for s in CANON:
    c = Counter()
    for r in rows:
        if r["subject"] != s: continue
        d = r["difficulty_guess"].strip().upper()
        d = diff_norm.get(d, "medium")
        c[d] += 1
    total = sum(c.values())
    difficulty_weights[s] = {k: round(v/total, 4) for k, v in c.most_common()}

config = {
    "name": "UPSC GS Paper I \u2014 PYQ-derived (2015-2026, recency-weighted, 2015 answers unverified)",
    "scope": "UPSC GS Paper I only. Additive to BPSC config; does not modify it.",
    "years_included": years,
    "recency_weighting": "linear 1..9, oldest(2015)->newest(2026)",
    "total_questions_analyzed": len(rows),
    "official_key_verified_questions": sum(1 for r in rows if r["key_status"] == "official-verified"),
    "unverified_year_note": "2015 (100 Qs) has no official UPSC answer key found on upsc.gov.in \u2014 tagged for subject/topic only, correct_option is blank, excluded from any scoring-accuracy claim but INCLUDED in subject-weight computation (subject tagging doesn't depend on the key).",
    "subject_weights": subject_weights,
    "sub_topic_weights": subtopic_weights,
    "difficulty_weights": difficulty_weights,
}

out_path = os.path.join(OUT, "upsc_gs1_distribution_config.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(config, f, ensure_ascii=False, indent=2)
print("wrote", out_path)
print(json.dumps({"subject_weights": subject_weights}, indent=2))
