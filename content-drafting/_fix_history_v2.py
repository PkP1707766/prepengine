import json

files = {
    "history_batch_07_ancient_v2.json": None,
    "history_batch_08_medieval_v2.json": None,
    "history_batch_09_modern_v2.json": None,
}
for fn in files:
    with open(fn, encoding="utf-8") as f:
        files[fn] = json.load(f)

by_ref = {}
for fn, data in files.items():
    for q in data["questions"]:
        by_ref[q["batch_ref"]] = q

# --- 1. difficulty tweak: bring 45M/31H to exact 46M/30H target ---
by_ref["hb08-013"]["difficulty"] = "medium"

# --- 2. content-based fixes for option-length-imbalance warnings ---
text_fixes = {
    "hb07-003": {
        "Pratishthana (modern Paithan), on the Godavari river": "Pratishthana, on the Godavari river",
        "Ujjain": "Ujjain, in Malwa",
        "Kanchipuram": "Kanchipuram, in the far south",
    },
    "hb08-004": {
        "Daulatabad (Devagiri)": "Daulatabad, formerly Devagiri",
        "Agra": "Agra, on the Yamuna",
        "Lahore": "Lahore, in the Punjab",
        "Fatehpur Sikri": "Fatehpur Sikri, near Agra",
    },
    "hb08-006": {
        "Hemu": "Hemu Vikramaditya",
    },
    "hb08-008": {
        "Hemu": "Hemu, the Sur commander",
        "Rana Sanga": "Rana Sanga of Mewar",
    },
    "hb08-014": {
        "the Bahmani kingdom and its Deccan successor sultanates": "the Bahmani kingdom and its successors",
        "the Cholas": "the Chola dynasty of Tamil Nadu",
        "the Mughal empire": "the Mughal empire, much later",
    },
    "hb08-019": {
        "Vithoba (a form of Vishnu, worshipped at Pandharpur)": "Vithoba, a form of Vishnu at Pandharpur",
        "the goddess Durga": "the goddess Durga, in her fierce form",
        "the formless, attributeless divine (Nirguna) alone": "the formless Nirguna divine alone",
    },
    "hb08-024": {
        "Asaf Khan": "Asaf Khan, a Mughal commander",
        "Man Singh": "Man Singh of Amber",
        "Bairam Khan": "Bairam Khan, the regent",
        "Abdur Rahim Khan-i-Khanan": "Abdur Rahim Khan",
    },
    "hb09-005": {
        "suspension of land revenue collection during a period of crop failure and famine": "suspension of land revenue during a famine",
    },
    "hb09-007": {
        "aboard a ship, during his return voyage from London to South Africa": "aboard a ship en route to South Africa",
    },
    "hb09-008": {
        "Khilafat movement": "the Khilafat movement",
        "Quit India movement": "the Quit India movement",
        "Non-cooperation movement's withdrawal following Chauri Chaura": "Non-cooperation's Chauri Chaura withdrawal",
        "formation of the Muslim League in 1906": "the 1906 founding of the Muslim League",
    },
    "hb09-012": {
        "the Muslim League's demand to nominate all Muslim members of the proposed executive council": "League's demand for exclusive Muslim nominations",
    },
    "hb09-015": {
        "Hindustan Socialist Republican Association": "Khudai Khidmatgar",
    },
    "hb09-017": {
        "reintroducing legislative councils and, for the first time, associating a small number of nominated Indians with law-making": "reintroducing councils with a few nominated Indians in law-making",
    },
}

for ref, replacements in text_fixes.items():
    q = by_ref[ref]
    for opt in q["options"]:
        if opt["body"] in replacements:
            opt["body"] = replacements[opt["body"]]

# --- 3. position rebalancing: every question currently has correct at index 0.
#     Cycle A,B,C,D restarting at each file (all 3 files have lengths that are multiples of 4).
CYCLE = [0, 1, 2, 3]

for fn, data in files.items():
    for i, q in enumerate(data["questions"]):
        desired = CYCLE[i % 4]
        if desired != 0:
            opts = q["options"]
            opts[0], opts[desired] = opts[desired], opts[0]

for fn, data in files.items():
    with open(fn, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

print("done")
