"""Parse CSAT 2023 and 2026 papers into per-question tagged rows.

CSAT 2023 source: csat_2023.txt (compiled Telegram PDF, has
'Directions for the following N (word) items' RC markers, 2-column layout).

CSAT 2026 source: csat_2026.txt (VisionIAS answer-key PDF, clean single-column,
has 'Directions for the next N (word) items:' before each RC passage; 80 Qs
with 'Answer: (x)' rows).

RC detection: uses explicit 'Directions for the (following|next) N items'
markers to mark the next N consecutive Qs as Reading Comprehension.

Quant vs Reasoning: keyword-based heuristic — noted as unreliable in
ANALYSIS_NOTES §15 but adequate for year-level aggregate distributions.
"""
import re, csv, os, sys
from collections import Counter

SCRATCH_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRATCH_DIR)
from official_keys import KEYS

OUT_DIR = r"C:\Users\Pk\prepengine\pyq-analysis-upsc"

QUANT_KW = [
    "divided by", "remainder", "digits", "square", "rectangle", "cube",
    "percent", "%", "ratio", "average", "mean ", "median",
    "kilometre", "metre", "km/h", "km/hr", "litre", "kg",
    "speed", "distance", "time taken", "seconds", "minutes ", "hours",
    "days", "wages", "cost", "price", "profit", "loss",
    "compound interest", "simple interest",
    "probability", "combination", "permutation",
    "sum of", "product of", "difference of", "multiple of",
    "prime", "factor", "divisible", "integer",
    "series", "sequence", "arithmetic", "geometric",
    "geometry", "triangle", "circle ", "diameter", "radius",
    "angle", "perimeter", "area", "volume",
    "fraction", "decimal", "quotient",
    "age", "elder", "younger",
    "mixture", "concentration",
    "pipe", "tank", "fills", "empties",
    "ratio of", "value of", "how many", "in how many",
    "weights", "measure", "measuring",
]
REASONING_KW = [
    "coded as", "coding-decoding", "cipher",
    "seating", "sitting", "row", "arrangement",
    "family", "brother", "sister", "father", "mother", "cousin", "son", "daughter",
    "north of", "south of", "east of", "west of", "direction",
    "syllogism",
    "consider the following statements",
    "logical", "reasoning", "deduce", "inference",
    "true statement", "false statement",
    "clock", "calendar", "day of the week",
    "puzzle",
    "if all", "if some", "if none",
    "which of the following can be",
    "select the correct answer",
    "not less than", "not greater than",
    "cube is painted", "small cubes",
    "statement-i", "statement-ii", "statement i", "statement ii",
]


def classify_qr(text):
    tl = text.lower()
    q_score = sum(1 for kw in QUANT_KW if kw in tl)
    r_score = sum(1 for kw in REASONING_KW if kw in tl)
    if q_score > r_score:
        return "Quantitative Aptitude"
    if r_score > q_score:
        return "Logical Reasoning"
    # tie-breakers
    if re.search(r"\b\d+\s*(?:km|kg|litre|percent|%|metre|m/s)\b", tl):
        return "Quantitative Aptitude"
    if re.search(r"\bhow\s+many\b", tl) and re.search(r"\b\d+\b", tl):
        return "Quantitative Aptitude"
    return "Logical Reasoning"


def parse_2026():
    path = os.path.join(SCRATCH_DIR, "csat_2026.txt")
    text = open(path, encoding="utf-8", errors="replace").read()
    # Strip form-feeds (page breaks) that pdftotext puts at start of lines
    text = text.replace("\x0c", "")
    lines = text.split("\n")

    # Find question starts: line begins with "N.  " where N is 1..80
    q_starts = {}  # qnum -> 0-indexed line
    for i, line in enumerate(lines):
        m = re.match(r"^(\d{1,2})\.\s+\S", line)
        if m:
            qn = int(m.group(1))
            if 1 <= qn <= 80 and qn not in q_starts:
                q_starts[qn] = i

    # Find RC group markers: "Directions for the (next|following) N (word) items"
    directions = []  # (line_index, N)
    dir_re = re.compile(r"Directions for the (?:next|following)\s+(\d+)\s*\(?\w*\)?\s*items?", re.I)
    for i, line in enumerate(lines):
        m = dir_re.search(line)
        if m:
            directions.append((i, int(m.group(1))))

    rc_qs = set()
    sorted_qs = sorted(q_starts.keys())
    for dir_line, n in directions:
        following = [q for q in sorted_qs if q_starts[q] > dir_line]
        if not following:
            continue
        first_q = following[0]
        # Assign the next N questions numerically (guarding gaps)
        assigned = 0
        cur = first_q
        while assigned < n and cur <= 80:
            if cur in q_starts:
                rc_qs.add(cur)
                assigned += 1
            cur += 1

    # Extract each question's text and answer
    rows = []
    key = KEYS.get(("2026", "GS2"), {})
    for q in range(1, 81):
        if q not in q_starts:
            continue
        start = q_starts[q]
        # End at next Q# start OR next Directions marker OR EOF
        end_candidates = [q_starts[nq] for nq in sorted_qs if q_starts[nq] > start]
        end = min(end_candidates) if end_candidates else len(lines)
        body = "\n".join(lines[start:end])
        # Find answer
        am = re.search(r"Answer:\s*\(([a-dA-D])\)", body)
        stated = am.group(1).upper() if am else ""
        official = key.get(q, "")
        mismatch = ("Y" if stated and official and stated != official else "")
        subcat = "Reading Comprehension" if q in rc_qs else classify_qr(body)
        snippet = re.sub(r"\s+", " ", body[:220])
        rows.append({
            "exam": "upsc", "year": "2026", "paper": "CSAT",
            "question_number": q,
            "csat_subcategory": subcat,
            "correct_option": official,
            "source_stated_answer": stated,
            "answer_mismatch": mismatch,
            "snippet": snippet,
        })
    return rows


def parse_2023():
    """Parse CSAT 2023 from VisionIAS single-column solution PDF text
    (source: cdn.visionias.in/value_added_material/a6761-csat-prelims-2023.pdf).
    Same structure as 2026 parser: Q# lines '\nN.  <stem>', Answer: (x) lines,
    and 'Directions for the following N (word) items' RC markers.

    Do NOT trust VisionIAS's stated Answer: line as correct_option — always use
    official upsc.gov.in key from official_keys.py.
    """
    path = os.path.join(SCRATCH_DIR, "csat_2023.txt")
    text = open(path, encoding="utf-8", errors="replace").read()
    text = text.replace("\x0c", "")
    lines = text.split("\n")

    q_starts = {}
    for i, line in enumerate(lines):
        m = re.match(r"^(\d{1,2})\.\s+\S", line)
        if m:
            qn = int(m.group(1))
            if 1 <= qn <= 80 and qn not in q_starts:
                q_starts[qn] = i

    directions = []
    dir_re = re.compile(r"Directions for the (?:following|next)\s+(\d+)\s*\(?\w*\)?\s*items?", re.I)
    for i, line in enumerate(lines):
        m = dir_re.search(line)
        if m:
            directions.append((i, int(m.group(1))))

    sorted_qs = sorted(q_starts.keys())
    rc_qs = set()
    for dir_line, n in directions:
        following = [q for q in sorted_qs if q_starts[q] > dir_line]
        if not following:
            continue
        first_q = following[0]
        assigned = 0
        cur = first_q
        while assigned < n and cur <= 80:
            if cur in q_starts:
                rc_qs.add(cur)
                assigned += 1
            cur += 1

    rows = []
    key = KEYS.get(("2023", "GS2"), {})
    for q in range(1, 81):
        if q not in q_starts:
            rows.append({
                "exam": "upsc", "year": "2023", "paper": "CSAT",
                "question_number": q,
                "csat_subcategory": "UNPARSED",
                "correct_option": key.get(q, ""),
                "source_stated_answer": "", "answer_mismatch": "",
                "snippet": "",
            })
            continue
        start = q_starts[q]
        end_candidates = [q_starts[nq] for nq in sorted_qs if q_starts[nq] > start]
        end = min(end_candidates) if end_candidates else len(lines)
        body = "\n".join(lines[start:end])
        am = re.search(r"Answer:\s*\(([a-dA-D])\)", body)
        stated = am.group(1).upper() if am else ""
        official = key.get(q, "")
        mismatch = ("Y" if stated and official and stated != official else "")
        subcat = "Reading Comprehension" if q in rc_qs else classify_qr(body)
        snippet = re.sub(r"\s+", " ", body[:220])
        rows.append({
            "exam": "upsc", "year": "2023", "paper": "CSAT",
            "question_number": q,
            "csat_subcategory": subcat,
            "correct_option": official,
            "source_stated_answer": stated,
            "answer_mismatch": mismatch,
            "snippet": snippet,
        })
    return rows


def main():
    r2023 = parse_2023()
    r2026 = parse_2026()
    all_rows = r2023 + r2026

    fields = ["exam", "year", "paper", "question_number", "csat_subcategory",
              "correct_option", "source_stated_answer", "answer_mismatch", "snippet"]
    out = os.path.join(OUT_DIR, "upsc_csat_2023_2026_tagged.csv")
    with open(out, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        for r in all_rows:
            w.writerow(r)

    for y in ("2023", "2026"):
        rows = [r for r in all_rows if r["year"] == y]
        cats = Counter(r["csat_subcategory"] for r in rows)
        total = sum(cats.values())
        print(f"CSAT {y}: {total} Qs total, {dict(cats)}")
    print(f"Output: {out}")

if __name__ == "__main__":
    main()
