import re, sys

SP = r"C:\Users\Pk\AppData\Local\Temp\claude\C--Users-Pk-prepengine\04cf44ff-ff93-4025-852f-3b83823bbb62\scratchpad\upsc"

def load(fname):
    data = open(fname, encoding="utf-8", errors="replace").read()
    return data.split("\x0c")

def index(fname, label):
    pages = load(fname)
    print(f"=== {label}: {len(pages)} pages ===")
    year_re = re.compile(r"Examination[^\d]{0,10}(20\d\d)")
    key_re = re.compile(r"ANSWER\s*KEY|ANSWER\s*-?\s*KEY|Key\s*to\s*(the\s*)?(question|test)", re.I)
    current_year = None
    rows = []
    for i, p in enumerate(pages, start=1):
        head = p.strip()[:60].replace("\n", " ")
        ym = year_re.search(p)
        year_found = ym.group(1) if ym else ""
        is_key = bool(key_re.search(p))
        rows.append((i, year_found, is_key, head))
    for r in rows:
        if r[1] or r[2]:
            print(r)

index(SP + r"\gs1_full.txt", "GS Paper I")
print()
index(SP + r"\csat_full.txt", "CSAT")
