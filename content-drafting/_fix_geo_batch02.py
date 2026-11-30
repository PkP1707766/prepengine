import json

path = 'geography_batch_02_physical_india.json'
d = json.load(open(path, encoding='utf-8'))
by_ref = {q['batch_ref']: q for q in d['questions']}

by_ref['geo-phin-007']['options'][2]['body'] = "Cold air from the Himalayas deflects the monsoon winds away from the region"
by_ref['geo-phin-007']['options'][3]['body'] = "The region's high elevation prevents monsoon clouds from forming"
by_ref['geo-phin-020']['options'][2]['body'] = "It receives heavy snowfall each winter due to its high elevation"
by_ref['geo-phin-021']['options'][3]['body'] = "It is composed of fine, fertile alluvial silt ideal for rice cultivation"

def rotate_correct_to(ref, target_idx):
    q = by_ref[ref]
    opts = q['options']
    ci = next(i for i,o in enumerate(opts) if o['isCorrect'])
    correct = opts[ci]
    others = [o for i,o in enumerate(opts) if i != ci]
    q['options'] = others[:target_idx] + [correct] + others[target_idx:]

for ref in ['geo-phin-007','geo-phin-010','geo-phin-012','geo-phin-013']:
    rotate_correct_to(ref, 2)
for ref in ['geo-phin-004','geo-phin-005','geo-phin-006','geo-phin-008','geo-phin-009','geo-phin-011']:
    rotate_correct_to(ref, 3)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("done")
