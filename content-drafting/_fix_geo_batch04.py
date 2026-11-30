import json

path = 'geography_batch_04_physical_general.json'
d = json.load(open(path, encoding='utf-8'))
by_ref = {q['batch_ref']: q for q in d['questions']}

by_ref['geo-phgen-016']['options'][1]['body'] = "The reflection of most incoming solar radiation back into space by clouds"
by_ref['geo-phgen-022']['options'][1]['body'] = "A single fixed rate at which rock erodes, regardless of composition or climate"

def rotate_correct_to(ref, target_idx):
    q = by_ref[ref]
    opts = q['options']
    ci = next(i for i,o in enumerate(opts) if o['isCorrect'])
    correct = opts[ci]
    others = [o for i,o in enumerate(opts) if i != ci]
    q['options'] = others[:target_idx] + [correct] + others[target_idx:]

for ref in ['geo-phgen-001','geo-phgen-002']:
    rotate_correct_to(ref, 0)
for ref in ['geo-phgen-005','geo-phgen-006','geo-phgen-007','geo-phgen-008','geo-phgen-003']:
    rotate_correct_to(ref, 3)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("done")
