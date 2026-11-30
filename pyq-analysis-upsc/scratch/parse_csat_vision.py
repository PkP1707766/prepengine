import re, json, sys
from collections import Counter

def classify(text_block):
    t = text_block.lower()
    if any(k in t for k in ["you are the", "you are a district", "you are posted as", "as an officer",
                              "you are working as", "as the head of"]):
        return "Decision Making"
    quant_kw = ["percent", "%", "rs ", "rs.", "₹", "ratio", "profit", "loss", "average", "speed", "distance",
                "km/h", "km per", "litre", " kg", "clock", "hour hand", "minute hand", " age ", "sum of",
                "product of", "divisible", "remainder", "prime number", "digit", "how many litres",
                "cost", "interest", "work in", "days to complete", "fraction", "square", "cube root",
                "rectangle", "triangle", "area of", "volume of", "terms in the following sequence",
                "natural number", "integer"]
    reasoning_kw = ["direction", "coding", "code, ", "blood relation", "seating", "arrange the", "puzzle",
                    "conclusion", "syllogism", "venn", "calendar", "day of the week",
                    "mirror image", "water image", "true or false", "statement-i", "statement i",
                    "which one of the following is a valid", "matrix", "cube is painted"]
    quant_score = sum(1 for k in quant_kw if k in t)
    reasoning_score = sum(1 for k in reasoning_kw if k in t)
    if reasoning_score > quant_score:
        return "Logical Reasoning"
    return "Quantitative Aptitude"

def parse_file(path, expected_max, encoding="utf-8"):
    text = open(path, encoding=encoding, errors="replace").read()
    lines = text.split("\n")

    q_starts = []
    for i, l in enumerate(lines):
        m = re.match(r"^\s*(\d{1,3})\.\s+\S", l)
        if m:
            n = int(m.group(1))
            q_starts.append((i, n))
    accepted = []
    last = 0
    for i, n in q_starts:
        if n == last + 1:
            accepted.append((i, n))
            last = n

    # find RC blocks: "Directions for the following N (word) items" -> mark next N accepted questions as RC
    rc_qnums = set()
    for m in re.finditer(r"Directions for the following\s+(\d+)\s*\(?\w*\)?\s*items", text, re.I):
        pos = m.start()
        # find first accepted question whose line starts after this position
        line_no = text[:pos].count("\n")
        n_items = int(m.group(1))
        following = [n for (i, n) in accepted if i > line_no]
        for n in following[:n_items]:
            rc_qnums.add(n)

    results = []
    for idx, (i, n) in enumerate(accepted):
        end = accepted[idx+1][0] if idx+1 < len(accepted) else len(lines)
        block = "\n".join(lines[i:end])
        ans_m = re.search(r"Answer\s*:\s*\(([a-dA-D])\*?\)", block)
        answer = ans_m.group(1).upper() if ans_m else ""
        subcat = "Reading Comprehension" if n in rc_qnums else classify(block)
        results.append({"question_number": n, "subcategory": subcat, "answer_from_source": answer,
                         "snippet": re.sub(r"\s+", " ", block[:180])})
    return results, len(accepted)

if __name__ == "__main__":
    path = sys.argv[1]
    expected = int(sys.argv[2])
    enc = sys.argv[3] if len(sys.argv) > 3 else "utf-8"
    results, count = parse_file(path, expected, enc)
    print("parsed", count, "questions")
    c = Counter(r["subcategory"] for r in results)
    print(c)
    missing = sorted(set(range(1, expected+1)) - set(r["question_number"] for r in results))
    print("missing:", missing)
    out = path.rsplit(".", 1)[0] + "_parsed.json"
    json.dump(results, open(out, "w", encoding="utf-8"), indent=1)
    print("wrote", out)
