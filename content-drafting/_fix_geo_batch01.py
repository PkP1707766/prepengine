import json

path = 'geography_batch_01_world.json'
d = json.load(open(path, encoding='utf-8'))
by_ref = {q['batch_ref']: q for q in d['questions']}

# wording fixes -- remove gratuitous absolutist words
by_ref['geo-world-014']['options'][0]['body'] = "It has no coastline -- its boundary is instead formed by encircling ocean currents"
by_ref['geo-world-014']['options'][1]['body'] = "It lies below sea level, similar in concept to the Dead Sea"
by_ref['geo-world-014']['options'][2]['body'] = "It freezes over completely during the winter months"
by_ref['geo-world-014']['options'][3]['body'] = "It was formed by the delta deposits of a major river"
by_ref['geo-world-015']['options'][3]['body'] = "Close to the polar circles in both hemispheres"
by_ref['geo-world-032']['options'][3]['body'] = "Passive margin, with no plate boundary activity present"

def rotate_correct_to(ref, target_idx):
    q = by_ref[ref]
    opts = q['options']
    ci = next(i for i,o in enumerate(opts) if o['isCorrect'])
    correct = opts[ci]
    others = [o for i,o in enumerate(opts) if i != ci]
    q['options'] = others[:target_idx] + [correct] + others[target_idx:]

for ref in ['geo-world-001','geo-world-003','geo-world-006','geo-world-008',
            'geo-world-012','geo-world-015','geo-world-017']:
    rotate_correct_to(ref, 3)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("done")
