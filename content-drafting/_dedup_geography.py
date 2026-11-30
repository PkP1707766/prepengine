import json, re, io, sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

files = [
 'geography_batch_01_world.json','geography_batch_02_physical_india.json',
 'geography_batch_03_economic_minerals.json','geography_batch_04_physical_general.json',
 'geography_batch_05_rivers_lakes_islands.json','geography_batch_06_human_settlement.json',
 'geography_batch_07_economic_agriculture.json',
]
new_qs = []
for fn in files:
    d = json.load(open(fn, encoding='utf-8'))
    for q in d['questions']:
        new_qs.append({'concept_group_id': q['concept_group_id'], 'body': q['body'], 'batch_ref': q['batch_ref']})

print("new questions loaded:", len(new_qs))
assert len(new_qs) == 150

existing = json.load(open('existing_750.json', encoding='utf-8'))
print("existing rows loaded:", len(existing))
assert len(existing) == 750

STOP = set("the a an of in on to for and or by is was are were be been being with this that these those which what if state states india indian article schedule amendment act president governor union parliament house lok rajya sabha vidhan under does world largest smallest general physical special provisions".split())
PREFIXES = {'geo','world','phin','phgen','riv','hum','agri','econm','bs1','bs2','bs3','hist','pol','parl','pri','exec','jud','fr','body','sch','cse','amd','pty'}

def tokens(cgid):
    parts = re.split(r'[-_]', cgid.lower())
    return set(p for p in parts if len(p) >= 4 and p not in STOP and p not in PREFIXES and not p.isdigit())

existing_tok = [(row, tokens(row['concept_group_id'] or '')) for row in existing]

candidates = []
for nq in new_qs:
    nt = tokens(nq['concept_group_id'])
    for row, et in existing_tok:
        shared = nt & et
        if len(shared) >= 2:
            candidates.append((nq['batch_ref'], nq['concept_group_id'], row['subject'], row['topic'], row['concept_group_id'], sorted(shared)))

print("\ncandidates vs 750 existing (2+ shared distinctive tokens):", len(candidates))
for c in candidates:
    print(c)

# internal check within the 150 new questions
toks150 = [(q['batch_ref'], q['concept_group_id'], tokens(q['concept_group_id'])) for q in new_qs]
internal_pairs = []
for i in range(len(toks150)):
    for j in range(i+1, len(toks150)):
        shared = toks150[i][2] & toks150[j][2]
        if len(shared) >= 2:
            internal_pairs.append((toks150[i][0], toks150[i][1], toks150[j][0], toks150[j][1], sorted(shared)))

print("\ninternal candidate pairs (2+ shared tokens):", len(internal_pairs))
for p in internal_pairs:
    print(p)
