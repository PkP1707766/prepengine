import re, os, json, csv, html

SCRATCH = r"C:\Users\Pk\prepengine\pyq-analysis-upsc\scratch"
YEARS = ["2015","2016","2017","2020","2021","2022","2023","2024","2026"]

def load_lines(year):
    path = os.path.join(SCRATCH, f"decoder_{year}_text.txt")
    text = open(path, encoding="utf-8").read()
    return [html.unescape(l) for l in text.split("\n")]

def extract_distribution(lines, year):
    candidates = {f"Subject Distribution {year}", f"Subject-wise Distribution ({year})"}
    try:
        start = next(i for i,l in enumerate(lines) if l.strip() in candidates)
    except StopIteration:
        return []
    # header: Subject / Qs (~) / Difficulty / Hot Areas  then repeating groups of 4
    # find end: next line that looks like a section heading pattern (e.g. "20xx Pattern Signals" or "SECTION 1 of")
    rows = []
    i = start + 1 + 4  # skip the 4 column-header labels (wording varies: "Hot Areas" vs "Standout Topics" etc.)
    while i + 3 < len(lines):
        subj, qs, diff, hot = lines[i].strip(), lines[i+1].strip(), lines[i+2].strip(), lines[i+3].strip()
        if subj.endswith("Pattern Signals for 2026") or subj.startswith("SECTION") or not qs.startswith("~"):
            break
        rows.append({"subject": subj, "approx_questions": qs.lstrip("~"), "difficulty": diff, "hot_areas": hot})
        i += 4
    return rows

PYQ_RE = re.compile(r"^PYQ #(\d{4})-Q(\d{1,3})\s*(?:\xb7|\u00b7|-)?\s*(.*)$")

def extract_questions(lines, year):
    idxs = [i for i,l in enumerate(lines) if PYQ_RE.match(l.strip())]
    out = []
    for n, i in enumerate(idxs):
        m = PYQ_RE.match(lines[i].strip())
        yr, qnum, title = m.group(1), int(m.group(2)), m.group(3).strip()
        end = idxs[n+1] if n+1 < len(idxs) else len(lines)
        block = [l.strip() for l in lines[i+1:end] if l.strip()]
        # expected next 5 lines: "UPSC YYYY", difficulty, subject, subtopic, "2026 XXX"
        difficulty = subject = subtopic = ""
        if len(block) >= 4:
            # block[0] should be "UPSC YYYY"
            difficulty = block[1] if len(block) > 1 else ""
            subject = block[2] if len(block) > 2 else ""
            subtopic = block[3] if len(block) > 3 else ""
        # find answer line
        answer = ""
        verdict = ""
        for l in block:
            am = re.match(r"^Answer:\s*\(([a-dA-D])\)", l)
            if am:
                answer = am.group(1).upper()
            if l in ("OFFICIAL","CONTESTED","DROPPED"):
                verdict = l
        full_text = " | ".join(block)
        dropped = ("DROPPED" in block) or ("dropped" in title.lower())
        out.append({
            "year": yr, "question_number": qnum, "title": title,
            "difficulty": difficulty, "subject": subject, "subtopic": subtopic,
            "answer": answer, "verdict": verdict, "dropped": dropped,
            "raw_block": full_text
        })
    return out

all_questions = []
all_distributions = []
for year in YEARS:
    lines = load_lines(year)
    dist = extract_distribution(lines, year)
    for d in dist:
        d["year"] = year
    all_distributions.extend(dist)
    qs = extract_questions(lines, year)
    # dedupe by question_number, preferring the entry with a non-empty subject
    best = {}
    for q in qs:
        key = q["question_number"]
        if key not in best or (not best[key]["subject"] and q["subject"]):
            best[key] = q
    qs = [best[k] for k in sorted(best)]
    all_questions.extend(qs)
    print(year, "questions parsed:", len(qs), "distribution rows:", len(dist))

# write questions CSV (without raw_block, too long for CSV preview; keep separate JSON with full text)
with open(os.path.join(SCRATCH, "parsed_questions.json"), "w", encoding="utf-8") as f:
    json.dump(all_questions, f, ensure_ascii=False, indent=1)

with open(os.path.join(SCRATCH, "parsed_questions_summary.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["year","question_number","title","subject","subtopic","difficulty","answer","verdict","dropped"])
    w.writeheader()
    for q in all_questions:
        w.writerow({k:q[k] for k in w.fieldnames})

with open(os.path.join(SCRATCH, "parsed_distributions.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["year","subject","approx_questions","difficulty","hot_areas"])
    w.writeheader()
    for d in all_distributions:
        w.writerow(d)

print("TOTAL questions:", len(all_questions))
print("TOTAL distribution rows:", len(all_distributions))
