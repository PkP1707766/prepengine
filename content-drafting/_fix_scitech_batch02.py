import json

path = "scitech_batch_02_fresh.json"
with open(path, encoding="utf-8") as f:
    data = json.load(f)

by_ref = {q["batch_ref"]: q for q in data["questions"]}

# --- 1. content-based fixes for length-imbalance / absolutist-wording warnings ---
text_fixes = {
    "st02-006": {
        "Katalin Kariko": "Katalin Kariko",
        "Jennifer Doudna's own research supervisor": "Craig Venter",
    },
    "st02-015": {
        "resonance": "mechanical resonance",
        "diffraction": "wave diffraction",
    },
    "st02-022": {
        "ethylene": "ethylene gas",
        "styrene": "styrene monomer",
    },
    "st02-029": {
        "thylakoid membranes of the chloroplast": "thylakoid membrane",
        "cell nucleus": "the cell's nucleus",
    },
    "st02-031": {
        "auxin": "auxin (IAA)",
    },
    "st02-028": {
        "always be found only in its pure, uncombined form in nature": "is typically found in its pure, uncombined form in nature",
    },
    "st02-030": {
        "always takes several seconds to complete": "generally takes several seconds to complete",
    },
}

for ref, replacements in text_fixes.items():
    q = by_ref[ref]
    for opt in q["options"]:
        if opt["body"] in replacements:
            opt["body"] = replacements[opt["body"]]

# st02-034: full option rewrite (drop non-parallel absolutist "none of..." option)
q34 = by_ref["st02-034"]
q34["options"] = [
    {"body": "numbers", "isCorrect": False},
    {"body": "biomass", "isCorrect": False},
    {"body": "energy", "isCorrect": True},
    {"body": "matter", "isCorrect": False},
]

# --- 2. position swaps (index i <-> index j), content-preserving reorder ---
swaps = {
    "st02-003": (1, 2),
    "st02-004": (1, 3),
    "st02-006": (0, 1),
    "st02-007": (1, 2),
    "st02-008": (1, 3),
    "st02-011": (1, 2),
    "st02-012": (1, 3),
    "st02-013": (0, 1),
    "st02-014": (1, 2),
    "st02-015": (1, 2),
    "st02-016": (1, 3),
    "st02-019": (0, 2),
    "st02-020": (1, 3),
    "st02-021": (0, 2),
    "st02-023": (1, 2),
    "st02-024": (1, 3),
    "st02-025": (0, 1),
    "st02-026": (0, 1),
    "st02-027": (1, 2),
    "st02-028": (0, 3),
    "st02-031": (0, 2),
    "st02-032": (1, 3),
    "st02-033": (0, 1),
    "st02-034": (1, 2),
}

for ref, (i, j) in swaps.items():
    opts = by_ref[ref]["options"]
    opts[i], opts[j] = opts[j], opts[i]

with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("done")
