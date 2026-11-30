import csv, os

# Full 100-question tagging for UPSC GS1 2025, derived by direct reading of the verified
# compiled-PDF text (gs1_2025.txt, cross-checked against the official paper image earlier).
# correct_option from the official upsc.gov.in Series A key (already in official_keys.py).

ROWS = [
 (1,"Economy","Financial Markets","medium","With reference to investments... Alternative Investment Funds"),
 (2,"Economy","Banking & Finance","medium","Sources of income for the Reserve Bank of India"),
 (3,"Polity","Governance","medium-hard","Directorate of Enforcement / Revenue Intelligence table match"),
 (4,"Economy","Corporate Regulation","easy-medium","RBSR / Business Responsibility and Sustainability Report"),
 (5,"Economy","Taxation","easy-medium","Agricultural income tax exemption statements"),
 (6,"Current Affairs","Schemes & Indices","medium","Minerals Security Partnership / Mines Act 2023 amendment"),
 (7,"Economy","Financial Markets","easy-medium","Bondholders vs stockholders risk"),
 (8,"Economy","Financial Markets","medium","India equity options trading statements"),
 (9,"Environment & Ecology","Climate & Pollution","easy-medium","Circular economy statements"),
 (10,"Economy","Fiscal Policy","medium","Capital receipts statements"),
 (11,"History","Modern","medium","Raja Ram Mohan Roy statements"),
 (12,"History","Modern","medium","Non-Cooperation Programme subjects"),
 (13,"History","Medieval","medium","Araghatta irrigation device"),
 (14,"History","Ancient","hard","Pallava king titles Mattavilasa/Vichitrachitta/Gunabhara"),
 (15,"History","Ancient","medium","Fa-hien Chinese pilgrim / Gupta king"),
 (16,"History","Ancient","hard","Srivijaya military campaign"),
 (17,"History","Ancient","hard","Territorial region-river pairs 600-322 BC"),
 (18,"History","Modern","medium","Gandharva Mahavidyalaya founder"),
 (19,"History","Ancient","hard","Ashokan inscriptions Pradeshika/Rajuka/Yukta"),
 (20,"History","Modern","medium","Non-Cooperation Movement statements"),
 (21,"Current Affairs","International","easy-medium","NATO member countries count"),
 (22,"Geography","World","medium","Andes mountains countries"),
 (23,"Geography","Physical","medium","Equator-crossing water bodies"),
 (24,"Economy","Agriculture","medium","Turmeric production statements 2022-23"),
 (25,"Geography","Physical","medium","Continental drift evidences"),
 (26,"Geography","Climatology","medium-hard","Dust particles subtropical vs equatorial regions"),
 (27,"Geography","Climatology","medium-hard","January isotherms statements"),
 (28,"Geography","Physical","medium","Rock permeability chalk vs clay"),
 (29,"Environment & Ecology","Climate & Pollution","medium","Atmosphere/greenhouse gas statements"),
 (30,"Current Affairs","Schemes & Indices","easy","Rashtriya Gokul Mission"),
 (31,"Environment & Ecology","Climate & Pollution","medium-hard","Cement industry carbon emissions"),
 (32,"Current Affairs","International","medium-hard","COP28 Declaration on Climate and Health"),
 (33,"Science & Technology","Earth Science","medium-hard","Earth's rotation/axis shift, solar flares"),
 (34,"Current Affairs","International","medium-hard","Paris Agreement Article 6"),
 (35,"Current Affairs","International","medium","Nature Solutions Finance Hub for Asia-Pacific (ADB)"),
 (36,"Science & Technology","Tech & Innovation","medium","Direct Air Capture technology"),
 (37,"Environment & Ecology","Biodiversity","medium","Peacock/Gooty tarantula"),
 (38,"Environment & Ecology","Climate & Pollution","medium-hard","CO2 emissions India statements"),
 (39,"Environment & Ecology","Biodiversity","hard","Plant descriptions match (Cassava/Ginger/Malabar spinach/Mint/Papaya)"),
 (40,"Environment & Ecology","Biodiversity","medium","Oxygen production rainforest vs ocean phytoplankton"),
 (41,"Science & Technology","Tech & Innovation","easy-medium","Alternative powertrain vehicles"),
 (42,"Science & Technology","Tech & Innovation","medium","UAV statements"),
 (43,"Science & Technology","Tech & Innovation","medium","EV battery cathode elements"),
 (44,"Environment & Ecology","Pollution","easy","Plastic-containing items"),
 (45,"Science & Technology","Chemistry","medium","Coal gasification technology substances"),
 (46,"Science & Technology","Tech & Innovation","hard","CL-20/HMX/LLM-105 explosives"),
 (47,"Science & Technology","Tech & Innovation","medium-hard","Majorana 1 chip quantum computing"),
 (48,"Science & Technology","Biology","medium","Monoclonal antibodies statements"),
 (49,"Science & Technology","Biology","medium","Virus capability statements"),
 (50,"Science & Technology","Chemistry","medium","Activated carbon statements"),
 (51,"Polity","Constitutional Provisions","medium","Ordinance-making power statements"),
 (52,"History","Modern","hard","State formation pairs Arunachal/Nagaland/Tripura"),
 (53,"Polity","Governance","medium-hard","Inter-State Council/National Security Council/Zonal Councils"),
 (54,"Polity","Constitutional Provisions","medium-hard","Governor discretion / President reserving State bills"),
 (55,"Polity","Constitutional Provisions","hard","DPSP/Fundamental Duties/Fundamental Rights pairs"),
 (56,"Polity","Constitutional Provisions","medium-hard","Fifth Schedule Scheduled Area statements"),
 (57,"Current Affairs","National","medium","National Automotive Board/Coir Board ministries"),
 (58,"Polity","Constitutional Provisions","hard","Constitutional amendment ratification requirement"),
 (59,"Polity","Constitutional Provisions","medium-hard","Governor court immunity / MLA privileges"),
 (60,"Economy","Energy","medium","Petroleum and Natural Gas Regulatory Board activities"),
 (61,"Economy","Fiscal Policy","hard","Revenue/fiscal/primary deficit numerical"),
 (62,"Current Affairs","International","medium","International North-South Transport Corridor"),
 (63,"Economy","Financial Markets","medium-hard","Ethanol producers Brazil vs USA"),
 (64,"Environment & Ecology","Climate & Pollution","medium","Wet-bulb temperature World Bank report"),
 (65,"Economy","Fiscal Policy","hard","Fiscal deficit / gross primary deficit numerical"),
 (66,"Economy","Public Finance","medium-hard","15th Finance Commission recommendations"),
 (67,"Economy","Banking & Finance","medium","IBRD statements"),
 (68,"Economy","Banking & Finance","medium","RTGS vs NEFT statements"),
 (69,"Current Affairs","Schemes & Indices","medium","UPI international merchant payment countries"),
 (70,"Current Affairs","Schemes & Indices","easy-medium","PM Surya Ghar Muft Bijli Yojana"),
 (71,"History","Modern","medium","Gandhiji 'Sedition has become my religion'"),
 (72,"History","Ancient","easy","Dancing Girl Mohenjo-daro material"),
 (73,"History","Modern","medium-hard","Chauri Chaura incident legal defence"),
 (74,"History","Modern","medium","Gandhiji and Harijan upliftment / Poona Pact"),
 (75,"History","Modern","medium","Fruits introduced by Portuguese"),
 (76,"Current Affairs","International","medium","Countries with more than 4 time zones"),
 (77,"Current Affairs","International","medium-hard","International Date Line Anadyr/Nome"),
 (78,"History","Modern","easy","Self-Respect Movement founder"),
 (79,"Current Affairs","International","medium","Resource-rich country pairs"),
 (80,"Current Affairs","International","medium-hard","Europe region-country pairs"),
 (81,"Science & Technology","Materials Science","medium","Rare earth elements TV screens"),
 (82,"Current Affairs","National","medium","Indian Railways National Rail Plan, Kavach system"),
 (83,"Current Affairs","Schemes & Indices","medium","Space missions Axiom-4/SpaDeX/Gaganyaan"),
 (84,"Current Affairs","Defence","medium-hard","India defence aircraft pairs"),
 (85,"Science & Technology","Chemistry","easy-medium","Artificial rainfall silver iodide"),
 (86,"Polity","Constitutional Provisions","medium","President's pardoning power"),
 (87,"Polity","Constitutional Provisions","hard","Speaker dissolution/removal statements"),
 (88,"Polity","Constitutional Provisions","medium-hard","MP disqualification 10th Schedule"),
 (89,"Economy","Mining","medium-hard","Minor minerals rules Centre vs State"),
 (90,"Environment & Ecology","Conservation & Policy","medium","Nature Restoration Law EU"),
 (91,"Polity","Governance","medium-hard","Panchayats at intermediate level statements"),
 (92,"Current Affairs","International","medium","BIMSTEC statements"),
 (93,"Current Affairs","National","medium","Gandhi Peace Prize jury"),
 (94,"Science & Technology","Tech & Innovation","medium","GAGAN system"),
 (95,"Current Affairs","International","medium","AI Action Summit Paris 2025"),
 (96,"Current Affairs","International","medium","International Year designations 2026-2029"),
 (97,"Current Affairs","International","medium","BRICS Summit Kazan"),
 (98,"Polity","Constitutional Provisions","hard","Lokpal statements"),
 (99,"Current Affairs","Sports","medium","Kho Kho World Cup"),
 (100,"Current Affairs","Sports","medium","Chess Olympiad Gukesh Dommaraju"),
]

import sys
sys.path.insert(0, os.path.dirname(__file__))
from official_keys import KEYS
key = KEYS[("2025","GS1")]

fields = ["exam","year","paper","question_number","title","subject","sub_topic",
          "raw_decoder_subject","ambiguous_subject","difficulty_guess",
          "correct_option","key_status","dropped"]
out_rows = []
for qn, subj, subtopic, diff, title in ROWS:
    official = key.get(qn, "")
    out_rows.append({
        "exam":"upsc","year":"2025","paper":"GS1","question_number":qn,"title":title,
        "subject":subj,"sub_topic":subtopic,"raw_decoder_subject":"manual_tag_no_decoder",
        "ambiguous_subject":"False","difficulty_guess":diff,
        "correct_option":official,"key_status":"official-verified" if official else "MISSING","dropped":"False",
    })

OUT = r"C:\Users\Pk\prepengine\pyq-analysis-upsc"
existing_path = os.path.join(OUT, "upsc_gs1_combined_2015-2026.csv")
existing_rows = list(csv.DictReader(open(existing_path, encoding="utf-8")))
all_rows = existing_rows + out_rows
with open(existing_path, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    for r in sorted(all_rows, key=lambda r: (r["year"], int(r["question_number"]))):
        w.writerow(r)
print("total rows now:", len(all_rows))
print("2025 rows added:", len(out_rows))
