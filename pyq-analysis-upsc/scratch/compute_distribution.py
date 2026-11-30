import csv, os
from collections import defaultdict, Counter

OUT = r"C:\Users\Pk\prepengine\pyq-analysis-upsc"
CANON = ["History", "Geography", "Polity", "Economy", "Environment & Ecology", "Science & Technology", "Current Affairs"]

rows = list(csv.DictReader(open(os.path.join(OUT, "upsc_gs1_combined_2015-2026.csv"), encoding="utf-8")))
years = sorted(set(r["year"] for r in rows), key=int)
weight_map = {y: i+1 for i, y in enumerate(years)}  # linear recency weight, oldest=1

print("Years included (oldest->newest):", years)
print("Recency weights:", weight_map)

# flat average (equal weight per year, each year normalized to 100 first so uneven totals don't matter)
flat_pct = {}
recency_pct = {}
total_weight = sum(weight_map.values())
for s in CANON:
    year_pcts = []
    for y in years:
        year_total = sum(1 for r in rows if r["year"] == y)
        year_subj = sum(1 for r in rows if r["year"] == y and r["subject"] == s)
        year_pcts.append((y, 100*year_subj/year_total))
    flat_pct[s] = sum(p for _, p in year_pcts) / len(year_pcts)
    recency_pct[s] = sum(weight_map[y]*p for y, p in year_pcts) / total_weight

print("\n=== Flat average vs recency-weighted average (subject %) ===")
print(f"{'Subject':<24}{'Flat avg':>10}{'Recency-wtd':>14}{'Delta':>10}")
for s in CANON:
    print(f"{s:<24}{flat_pct[s]:>9.1f}%{recency_pct[s]:>13.1f}%{recency_pct[s]-flat_pct[s]:>+9.1f}%")

# normalize recency to sum to 100 exactly (rounding)
tot = sum(recency_pct.values())
print(f"\n(recency-weighted total before norm: {tot:.2f}%)")

# variance/outlier check per subject across years
print("\n=== Year-to-year range per subject (min% - max%) ===")
for s in CANON:
    pcts = []
    for y in years:
        year_total = sum(1 for r in rows if r["year"] == y)
        year_subj = sum(1 for r in rows if r["year"] == y and r["subject"] == s)
        pcts.append(100*year_subj/year_total)
    print(f"{s:<24} min={min(pcts):5.1f}%  max={max(pcts):5.1f}%  spread={max(pcts)-min(pcts):5.1f}pp")

# difficulty distribution per subject
print("\n=== Difficulty distribution per subject (normalized labels only) ===")
diff_norm = {"EASY":"Easy","MED":"Medium","MEDIUM":"Medium","HARD":"Hard","MED-HARD":"Medium-Hard","EASY-MED":"Easy-Medium","MIXED":"Mixed"}
for s in CANON:
    c = Counter()
    for r in rows:
        if r["subject"] != s: continue
        d = r["difficulty_guess"].strip().upper()
        d = diff_norm.get(d, d if d else "UNLABELED")
        c[d] += 1
    total = sum(c.values())
    parts = ", ".join(f"{k}:{v}({100*v/total:.0f}%)" for k,v in c.most_common())
    print(f"{s:<24} {parts}")

# ambiguous flag rate
amb = sum(1 for r in rows if r["ambiguous_subject"] == "True")
print(f"\nAmbiguous-subject flagged rows: {amb}/{len(rows)} ({100*amb/len(rows):.1f}%)")

# key coverage
no_key = sum(1 for r in rows if r["key_status"] == "no_official_key_found")
dropped = sum(1 for r in rows if r["dropped"] == "True")
verified = sum(1 for r in rows if r["key_status"] == "official-verified")
print(f"\nTotal {len(rows)} | official-verified: {verified} | dropped: {dropped} | no official key (2015): {no_key}")
