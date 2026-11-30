import json, csv, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from official_keys import KEYS

SCRATCH = r"C:\Users\Pk\prepengine\pyq-analysis-upsc\scratch"
OUT = r"C:\Users\Pk\prepengine\pyq-analysis-upsc"

decoder_questions = json.load(open(os.path.join(SCRATCH, "parsed_questions.json"), encoding="utf-8"))

rows = []
for q in decoder_questions:
    year = q["year"]
    qn = q["question_number"]
    key = KEYS.get((year, "GS1"))
    official = None
    key_status = "no_official_key_found"
    dropped = False
    if key is not None:
        official = key.get(qn)
        if official == "X":
            dropped = True
            key_status = "official-dropped"
            official = ""
        elif official == "C_or_D":
            key_status = "official-multi-accepted"
        elif official:
            key_status = "official-verified"
        else:
            key_status = "MISSING_FROM_KEY_TABLE"  # shouldn't happen if key covers 1..100
    decoder_answer = q.get("answer", "")
    mismatch_flag = ""
    if official and decoder_answer and official not in ("C_or_D",) and official != decoder_answer:
        mismatch_flag = "decoder_answer_disagrees_with_official"

    rows.append({
        "exam": "upsc",
        "year": year,
        "paper": "GS1",
        "question_number": qn,
        "title": q.get("title", ""),
        "subject": q.get("subject", ""),
        "sub_topic": q.get("subtopic", ""),
        "difficulty_guess": q.get("difficulty", ""),
        "correct_option": official or "",
        "key_status": key_status,
        "dropped": dropped,
        "decoder_stated_answer": decoder_answer,
        "mismatch_flag": mismatch_flag,
    })

# write full combined CSV
fields = ["exam","year","paper","question_number","title","subject","sub_topic",
          "difficulty_guess","correct_option","key_status","dropped",
          "decoder_stated_answer","mismatch_flag"]
out_path = os.path.join(OUT, "upsc_gs1_combined_2015-2026.csv")
with open(out_path, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    for r in sorted(rows, key=lambda r: (r["year"], r["question_number"])):
        w.writerow(r)

print("wrote", out_path, "rows:", len(rows))

# summary stats
from collections import Counter
by_year_status = Counter((r["year"], r["key_status"]) for r in rows)
print("\n=== key coverage by year ===")
years = sorted(set(r["year"] for r in rows))
for y in years:
    total = sum(1 for r in rows if r["year"] == y)
    verified = sum(1 for r in rows if r["year"] == y and r["key_status"] == "official-verified")
    dropped = sum(1 for r in rows if r["year"] == y and r["dropped"])
    no_key = sum(1 for r in rows if r["year"] == y and r["key_status"] == "no_official_key_found")
    mismatches = sum(1 for r in rows if r["year"] == y and r["mismatch_flag"])
    print(f"{y}: total={total} verified={verified} dropped={dropped} no_official_key={no_key} decoder_disagreed={mismatches}")

subj_counts = Counter(r["subject"] for r in rows if r["subject"])
print("\n=== subject totals across all 9 years ===")
for s, c in subj_counts.most_common():
    print(f"{s}: {c}")
