import json

path = 'geography_batch_07_economic_agriculture.json'
d = json.load(open(path, encoding='utf-8'))
by_ref = {q['batch_ref']: q for q in d['questions']}

def rotate_correct_to(ref, target_idx):
    q = by_ref[ref]
    opts = q['options']
    ci = next(i for i,o in enumerate(opts) if o['isCorrect'])
    correct = opts[ci]
    others = [o for i,o in enumerate(opts) if i != ci]
    q['options'] = others[:target_idx] + [correct] + others[target_idx:]

rotate_correct_to('geo-agri-001', 2)
rotate_correct_to('geo-agri-002', 2)
rotate_correct_to('geo-agri-003', 3)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("done")
