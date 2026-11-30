import json

path = 'geography_batch_06_human_settlement.json'
d = json.load(open(path, encoding='utf-8'))
by_ref = {q['batch_ref']: q for q in d['questions']}

def rotate_correct_to(ref, target_idx):
    q = by_ref[ref]
    opts = q['options']
    ci = next(i for i,o in enumerate(opts) if o['isCorrect'])
    correct = opts[ci]
    others = [o for i,o in enumerate(opts) if i != ci]
    q['options'] = others[:target_idx] + [correct] + others[target_idx:]

rotate_correct_to('geo-hum-003', 0)
rotate_correct_to('geo-hum-004', 2)
rotate_correct_to('geo-hum-005', 2)
rotate_correct_to('geo-hum-006', 2)
rotate_correct_to('geo-hum-007', 3)
rotate_correct_to('geo-hum-008', 3)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("done")
