import json

edits = {
'polity_batch_01_parliament_legislature.json': {
    'pol-parl-016': {
        2: "To reduce a specific budgetary demand by a modest amount, registering disapproval",
        3: "To formally postpone the House's business for the remainder of that sitting day",
    },
    'pol-parl-025': {
        0: "It requires the member to have formally resigned from the party in writing before it can apply",
    },
    'pol-parl-033': {
        3: "An MP's immunity under Article 105(2) requires prior certification by the Speaker before each sitting of the House",
    },
},
'polity_batch_02_panchayati_raj.json': {
    'pol-pri-005': {
        3: "The state-level apex body that coordinates and supervises Gram Panchayats in a district",
    },
    'pol-pri-013': {
        1: "It applies only to Zila Parishads, not to Gram Panchayats or Panchayat Samitis",
        2: "It requires prior Presidential assent before any power can be devolved to a Panchayat",
    },
    'pol-pri-014': {
        2: "It created the first Panchayat structure specifically for Jammu & Kashmir before its reorganization",
    },
    'pol-pri-019': {
        0: "Chairperson offices are reserved for SC/ST only at the Zila Parishad level, not at Gram Panchayat or Panchayat Samiti level",
    },
    'pol-pri-020': {
        2: "It bars Panchayats from levying any tax whatsoever, confining them wholly to state grants-in-aid",
    },
},
'polity_batch_03_union_state_executive.json': {
    'pol-exec-004': {
        1: "Elected members of State Legislative Councils are included generally, alongside Assembly members",
    },
},
'polity_batch_04_judiciary.json': {
    'pol-jud-004': {
        3: "It was created by a Presidential Ordinance in 1993 and has faced no court challenge to date",
    },
},
'polity_batch_05_fundamental_rights_dpsp.json': {
    'pol-fr-005': {
        1: "It held that Article 21's protection applies solely to citizens, excluding foreign nationals",
        2: "It held that Article 21 could be suspended by an ordinary Act of Parliament without judicial review",
    },
    'pol-fr-006': {
        2: "They are enforceable solely in the Supreme Court, not in any High Court",
        3: "They automatically override any Fundamental Right they conflict with, without any court ruling",
    },
    'pol-fr-007': {
        0: "Any law made by a state legislature, regardless of subject matter, from challenge under Article 14",
        3: "Personal laws of religious communities, exempting them completely from constitutional scrutiny",
    },
    'pol-fr-014': {
        0: "That Parliament has absolutely no power to amend Part III under any circumstances",
    },
},
'polity_batch_06_constitutional_framework_history.json': {
    'pol-hist-007': {
        3: "It abolished the erstwhile princely states' remaining accession privileges",
    },
},
'polity_batch_07_constitutional_statutory_bodies.json': {
    'pol-body-007': {
        1: "It is a permanent statutory body, fixed in place by its own standing Act of Parliament",
    },
    'pol-body-008': {
        2: "The 42nd Amendment Act, 1976, which first created any commission for SCs or STs",
    },
    'pol-body-009': {
        0: "It was created directly by the Constitution in 1950 and has remained a constitutional body from that point forward",
        3: "It has remained purely non-statutory throughout, like NITI Aayog and the Law Commission, without any change in status",
    },
},
'polity_batch_08_schedules_special_provisions.json': {
    'pol-sch-003': {
        2: "To grant the Ninth Schedule's listed laws retrospective legal effect dating from 1935 onward",
    },
    'pol-sch-004': {
        0: "That the Ninth Schedule itself is wholly unconstitutional and must be struck from the Constitution",
        2: "That state legislatures, unlike Parliament, can no longer add any law to the Ninth Schedule",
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
