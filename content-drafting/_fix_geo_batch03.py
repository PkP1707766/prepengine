import json

path = 'geography_batch_03_economic_minerals.json'
d = json.load(open(path, encoding='utf-8'))
by_ref = {q['batch_ref']: q for q in d['questions']}

by_ref['geo-econm-020']['options'][1]['body'] = "A protected forest area where most industrial and mining activity is prohibited by law"

def rotate_correct_to(ref, target_idx):
    q = by_ref[ref]
    opts = q['options']
    ci = next(i for i,o in enumerate(opts) if o['isCorrect'])
    correct = opts[ci]
    others = [o for i,o in enumerate(opts) if i != ci]
    q['options'] = others[:target_idx] + [correct] + others[target_idx:]

for ref in ['geo-econm-001','geo-econm-002','geo-econm-003']:
    rotate_correct_to(ref, 2)
for ref in ['geo-econm-004','geo-econm-009','geo-econm-010','geo-econm-013','geo-econm-014','geo-econm-005']:
    rotate_correct_to(ref, 3)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("done")
