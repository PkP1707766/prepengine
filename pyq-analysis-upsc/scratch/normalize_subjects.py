import json, csv, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from official_keys import KEYS

SCRATCH = r"C:\Users\Pk\prepengine\pyq-analysis-upsc\scratch"
OUT = r"C:\Users\Pk\prepengine\pyq-analysis-upsc"

CANON = ["History", "Geography", "Polity", "Economy", "Environment & Ecology", "Science & Technology", "Current Affairs"]

# raw decoder label -> (canonical subject, sub_topic override or None to keep raw label, ambiguous?)
MAP = {
 "Ancient": ("History", "Ancient", False),
 "Ancient History": ("History", "Ancient", False),
 "Medieval": ("History", "Medieval", False),
 "Medieval History": ("History", "Medieval", False),
 "Modern": ("History", "Modern", False),
 "Modern History": ("History", "Modern", False),
 "Culture": ("History", "Art & Culture", False),
 "Religion": ("History", "Art & Culture", False),
 "Ancient/Geo": ("History", "Ancient", True),

 "Geo": ("Geography", "Physical/Human", False),
 "Geography": ("Geography", "Physical/Human", False),
 "World Geo": ("Geography", "World", False),
 "Geo/Eco": ("Geography", "Economic Geography", True),
 "Geography-Eco": ("Geography", "Economic Geography", True),

 "Polity": ("Polity", "Governance", False),
 "Polity-Eco": ("Polity", "Governance", True),
 "Polity-Health": ("Polity", "Governance", True),
 "Ethics": ("Polity", "Governance/Ethics", True),

 "Economy": ("Economy", "Macroeconomics", False),
 "Econ": ("Economy", "Macroeconomics", False),
 "Eco": ("Economy", "Macroeconomics", False),
 "Agri": ("Economy", "Agriculture", False),
 "Economy-IR": ("Economy", "Macroeconomics", True),
 "Eco-Sci": ("Economy", "Macroeconomics", True),
 "Eco-IR": ("Economy", "Macroeconomics", True),
 "Eco-Demog": ("Economy", "Demography", True),
 "Demography": ("Economy", "Demography", False),
 "Eco/Geo": ("Economy", "Economic Geography", True),
 "S&T/Econ": ("Economy", "Macroeconomics", True),
 "Econ/S&T": ("Economy", "Macroeconomics", True),
 "Eco-Env": ("Economy", "Macroeconomics", True),
 "Sci-Eco": ("Economy", "Macroeconomics", True),

 "Env": ("Environment & Ecology", "Ecology/Biodiversity", False),
 "Environment": ("Environment & Ecology", "Ecology/Biodiversity", False),
 "Bio": ("Environment & Ecology", "Biodiversity", False),
 "Biology": ("Environment & Ecology", "Biodiversity", False),
 "Botany": ("Environment & Ecology", "Biodiversity", False),
 "IR-Env": ("Environment & Ecology", "Global Environmental Agreements", True),
 "IR/Env": ("Environment & Ecology", "Global Environmental Agreements", True),

 "Sci-Tech": ("Science & Technology", "Tech & Innovation", False),
 "Tech": ("Science & Technology", "Tech & Innovation", False),
 "S&T": ("Science & Technology", "Tech & Innovation", False),
 "Energy": ("Science & Technology", "Energy Tech", False),
 "IR/Tech": ("Science & Technology", "Tech & Innovation", True),

 "CA": ("Current Affairs", "General", False),
 "CA-Agri": ("Current Affairs", "Schemes & Indices", True),
 "CA-IR": ("Current Affairs", "International", True),
 "CA-Polity": ("Current Affairs", "National", True),
 "Culture-CA": ("Current Affairs", "Awards & Appointments", True),
 "Schemes": ("Current Affairs", "Schemes & Indices", False),
 "IR": ("Current Affairs", "International", False),
 "IR-Agri": ("Current Affairs", "International", True),
 "IR-CA": ("Current Affairs", "International", True),
 "IR-Geo": ("Current Affairs", "International", True),
 "IR-Eco": ("Current Affairs", "International", True),
 "Defence": ("Current Affairs", "Defence", False),
 "Defense": ("Current Affairs", "Defence", False),
 "Sports": ("Current Affairs", "Sports", False),
}

decoder_questions = json.load(open(os.path.join(SCRATCH, "parsed_questions.json"), encoding="utf-8"))

rows = []
unmapped = set()
for q in decoder_questions:
    year = q["year"]
    qn = q["question_number"]
    raw_subject = q.get("subject", "")
    mapping = MAP.get(raw_subject)
    if mapping is None:
        unmapped.add(raw_subject)
        canon_subject, subtopic, ambiguous = ("UNMAPPED", raw_subject, True)
    else:
        canon_subject, subtopic, ambiguous = mapping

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

    rows.append({
        "exam": "upsc", "year": year, "paper": "GS1", "question_number": qn,
        "title": q.get("title", ""),
        "subject": canon_subject, "sub_topic": subtopic,
        "raw_decoder_subject": raw_subject,
        "ambiguous_subject": ambiguous,
        "difficulty_guess": q.get("difficulty", ""),
        "correct_option": official or "",
        "key_status": key_status,
        "dropped": dropped,
    })

print("unmapped raw subject labels:", unmapped)

fields = ["exam","year","paper","question_number","title","subject","sub_topic",
          "raw_decoder_subject","ambiguous_subject","difficulty_guess",
          "correct_option","key_status","dropped"]
out_path = os.path.join(OUT, "upsc_gs1_combined_2015-2026.csv")
with open(out_path, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    for r in sorted(rows, key=lambda r: (r["year"], r["question_number"])):
        w.writerow(r)
print("wrote", out_path, "rows:", len(rows))

from collections import Counter
print("\n=== canonical subject totals (all 9 years, 900 Qs) ===")
subj_counts = Counter(r["subject"] for r in rows)
for s in CANON:
    n = subj_counts.get(s, 0)
    pct = 100*n/len(rows)
    print(f"{s}: {n} ({pct:.1f}%)")
print("UNMAPPED:", subj_counts.get("UNMAPPED", 0))

print("\n=== per-year subject breakdown (count) ===")
years = sorted(set(r["year"] for r in rows))
print("Subject".ljust(24), *[y.rjust(6) for y in years])
for s in CANON:
    counts = [sum(1 for r in rows if r["year"]==y and r["subject"]==s) for y in years]
    print(s.ljust(24), *[str(c).rjust(6) for c in counts])
