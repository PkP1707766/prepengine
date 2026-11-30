import json

edits = {
'polity_batch_01_parliament_legislature.json': {
    'pol-parl-016': {
        1: "To let a member call a minister's attention to an urgent public matter and seek a statement",
        2: "To reduce a specific budgetary demand by only a token amount, registering disapproval",
        3: "To formally postpone all of the House's business for the remainder of that sitting day",
    },
},
'polity_batch_02_panchayati_raj.json': {
    'pol-pri-008': {
        0: "That PRIs had been given excessive, largely unchecked financial powers relative to state governments",
        3: "That excessive bureaucratic centralization had reduced PRIs to grassroots neglect -- a 'grammar of anarchy'",
    },
    'pol-pri-014': {
        1: "It extended a modified Panchayati Raj framework, respecting customary law, to Fifth Schedule Scheduled Areas",
        2: "It created the first-ever Panchayat structure specifically for Jammu & Kashmir before its reorganization",
    },
},
'polity_batch_04_judiciary.json': {
    'pol-jud-011': {
        0: "The Union Government's, treating the CJI's view as just one factor among many to be carefully weighed",
        1: "The Supreme Court's own -- the CJI's Collegium recommendation is effectively binding on the President",
    },
},
'polity_batch_06_constitutional_framework_history.json': {
    'pol-hist-007': {
        0: "It formally declared India's complete independence from British colonial rule",
        2: "It formally announced the partition of British India into India and Pakistan",
        3: "It abolished all of the erstwhile princely states' remaining accession privileges",
    },
},
'polity_batch_07_constitutional_statutory_bodies.json': {
    'pol-body-003': {
        0: "Members can be removed at any time by a simple executive order issued by the Union Cabinet",
        1: "A member can be removed only after the Supreme Court, on Presidential reference, holds an inquiry and recommends it",
        3: "Members cannot be removed under any circumstances whatsoever during their fixed term of office",
    },
},
'polity_batch_08_schedules_special_provisions.json': {
    'pol-sch-003': {
        1: "To empower Parliament to add or remove any Fundamental Right from Part III through ordinary legislation alone",
        2: "To grant all of the Ninth Schedule's listed laws retrospective legal effect dating from 1935 onward",
        3: "To protect listed laws from being void for violating Fundamental Rights, even if otherwise inconsistent with them",
    },
},
}

for fn, qedits in edits.items():
    d = json.load(open(fn, encoding='utf-8'))
    by_ref = {q['batch_ref']: q for q in d['questions']}
    for ref, opts_edit in qedits.items():
        q = by_ref[ref]
        for idx, newtext in opts_edit.items():
            q['options'][idx]['body'] = newtext
    with open(fn, 'w', encoding='utf-8') as f:
        json.dump(d, f, indent=2, ensure_ascii=False)
    print(f"updated {fn}: {len(qedits)} questions")
