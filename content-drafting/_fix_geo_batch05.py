import json

path = 'geography_batch_05_rivers_lakes_islands.json'
d = json.load(open(path, encoding='utf-8'))
by_ref = {q['batch_ref']: q for q in d['questions']}

by_ref['geo-riv-004']['options'][1]['body'] = "It is India's sole active volcanic island"
by_ref['geo-riv-011']['options'][1]['body'] = "It is a major Indian river confined to a single state's territory"
by_ref['geo-riv-011']['options'][2]['body'] = "It is a major Indian river with no tributaries joining it whatsoever"
by_ref['geo-riv-011']['options'][3]['body'] = "It is a major Indian river fed solely by glacial meltwater"
by_ref['geo-riv-018']['options'][2]['body'] = "India's sole underwater freshwater coral formations"

def rotate_correct_to(ref, target_idx):
    q = by_ref[ref]
    opts = q['options']
    ci = next(i for i,o in enumerate(opts) if o['isCorrect'])
    correct = opts[ci]
    others = [o for i,o in enumerate(opts) if i != ci]
    q['options'] = others[:target_idx] + [correct] + others[target_idx:]

for ref in ['geo-riv-003','geo-riv-004','geo-riv-008']:
    rotate_correct_to(ref, 2)
for ref in ['geo-riv-009','geo-riv-011','geo-riv-015','geo-riv-010','geo-riv-012','geo-riv-013']:
    rotate_correct_to(ref, 3)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("done")
