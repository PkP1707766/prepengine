import json

edits = {
'polity_batch_01_parliament_legislature.json': {
    'pol-parl-024': {
        0: "The minister has failed to answer a starred question addressed to them during Question Hour",
        1: "The minister has voted against the official party whip on an ordinary legislative bill",
        2: "The minister has remained absent from three consecutive sittings of the House without leave",
        3: "The minister withheld facts or gave misleading information, breaching the House's privilege",
    },
    'pol-parl-025': {
        0: "It requires the member to have formally resigned from the party in writing before it can apply at all",
        1: "It can be inferred from a member's conduct against the party, even without a written resignation",
        2: "It applies only to independent members, not to members elected on a party's own ticket or symbol",
        3: "It can only be invoked within 15 days of the member's election to that House of Parliament",
    },
    'pol-parl-033': {
        0: "An MP is immune from liability for anything said in Parliament, but this does not cover unauthorized outside publication",
        1: "An MP is immune from all legal liability for any statement, whether made inside or outside Parliament, on a matter of public importance",
        2: "An MP is immune from liability only for statements made during Question Hour, not during other parliamentary proceedings generally",
        3: "An MP's immunity under Article 105(2) requires prior certification by the Speaker before every sitting of the House",
    },
    'pol-parl-036': {
        0: "The power to impeach a sitting state Governor for alleged constitutional violations",
        1: "The power to convert any State List subject permanently into a Union List subject by simple resolution",
        2: "The power to recommend President's Rule in a state without reference to the Governor's own report",
        3: "The power to let Parliament legislate on a State List subject nationally, if Rajya Sabha passes a two-thirds resolution",
    },
},
'polity_batch_02_panchayati_raj.json': {
    'pol-pri-005': {
        0: "A body of persons on the electoral rolls of a village within a Panchayat area",
        1: "The elected executive committee that runs the day-to-day affairs of a Gram Panchayat",
        2: "A nominated advisory council of retired officials attached to each Panchayat Samiti",
        3: "The state-level apex body that coordinates and supervises all Gram Panchayats in a district",
    },
    'pol-pri-013': {
        0: "It directly and automatically confers a fixed, uniform list of powers on Panchayats nationwide",
        1: "It applies only to Zila Parishads, not to Gram Panchayats or Panchayat Samitis at all",
        2: "It requires prior Presidential assent before any power can ever be devolved to a Panchayat",
        3: "It leaves devolution to whatever law the state legislature enacts -- real functional power is a matter of state discretion",
    },
    'pol-pri-019': {
        0: "Chairperson offices are reserved for SC/ST only at the Zila Parishad level, not at Gram Panchayat or Panchayat Samiti level at all",
        1: "Article 243D(4) separately requires Chairperson offices at all three levels to be reserved for SC, ST, and women",
        2: "Chairperson reservation is left wholly unaddressed by the Constitution, decided solely by post-election consensus",
        3: "Chairperson offices are permanently held by whichever community wins the largest number of seats, with no rotation",
    },
    'pol-pri-020': {
        0: "It directly levies a uniform national Panchayat tax, collected by the Union and transferred onward to the states",
        1: "It lets the state legislature authorize a Panchayat to levy specified taxes and assign it state-collected revenue",
        2: "It bars Panchayats from levying any tax whatsoever, confining them wholly to state grants-in-aid every year",
        3: "It transfers the Union Finance Commission's entire mandate to the State Finance Commissions for Panchayat matters",
    },
    'pol-pri-021': {
        0: "Sixth Schedule areas received Panchayati Raj through PESA in 1996, exactly as Fifth Schedule areas did",
        1: "Sixth Schedule areas have their own Autonomous Councils and generally sit outside Panchayati Raj, unlike Fifth Schedule areas covered via PESA",
        2: "Sixth Schedule areas are run by ordinary Zila Parishads, with no distinct constitutional protection of their own",
        3: "There is no meaningful difference -- both are treated identically under Article 243M of the Constitution",
    },
},
'polity_batch_03_union_state_executive.json': {
    'pol-exec-004': {
        0: "Nominated members of the Rajya Sabha are included, since they bring valuable specialized expertise",
        1: "Elected members of every State Legislative Council are included, alongside Assembly members",
        2: "Elected Delhi and Puducherry Assembly members are included, following the 70th Amendment Act, 1992",
        3: "Elected members of Panchayats and Municipalities are included, to reflect grassroots representation directly",
    },
    'pol-exec-013': {
        0: "Collective responsibility runs to the Rajya Sabha alone, since it is the permanent House of Parliament",
        1: "Collective responsibility runs to the Lok Sabha alone, though a minister may still be drawn from the Rajya Sabha",
        2: "Collective responsibility runs jointly to both Houses, so a minister must belong to both simultaneously",
        3: "Collective responsibility applies only to the Prime Minister personally, not to the Council of Ministers as a body",
    },
},
'polity_batch_04_judiciary.json': {
    'pol-jud-004': {
        0: "It is explicitly named and defined under Article 124 of the Constitution's text itself",
        1: "It exists purely as a matter of statute, enacted through a dedicated Judges (Appointment) Act",
        2: "It has no textual basis in the Constitution -- it evolved through Supreme Court rulings on 'consultation'",
        3: "It was created by a Presidential Ordinance in 1993 and has never faced any court challenge since",
    },
    'pol-jud-007': {
        0: "Disputes between the Centre and states, or between states, involving a question on which a legal right depends",
        1: "Any private civil dispute between two individuals who happen to reside in different states",
        2: "Criminal appeals against a High Court's confirmation of a death sentence in a criminal case",
        3: "Election petitions challenging the return of a candidate as a Member of Parliament",
    },
    'pol-jud-014': {
        0: "A removal motion needs only a simple majority present in either House, then Presidential assent directly",
        1: "A motion signed by 100 Lok Sabha (or 50 Rajya Sabha) members is admitted, then a 3-member committee inquires before the House votes",
        2: "The Chief Justice of India alone conducts the inquiry and forwards a binding recommendation to the President",
        3: "The Election Commission supervises the inquiry, exactly as it does for legislator disqualification cases",
    },
    'pol-jud-015': {
        0: "It was upheld by the Supreme Court and still functions today as the current appointment mechanism",
        1: "It was struck down by the Court in 2015 for violating judicial independence, and the Collegium was restored",
        2: "It was repealed by Parliament itself in 2016, before the Supreme Court could rule on its validity",
        3: "It remains under an unresolved Supreme Court reference, with Collegium and NJAC operating in parallel since 2015",
    },
},
'polity_batch_05_fundamental_rights_dpsp.json': {
    'pol-fr-005': {
        0: "It held that any procedure restricting life or liberty must also be just, fair, and reasonable in substance",
        1: "It held that Article 21's protection applies solely to citizens, excluding all foreign nationals",
        2: "It held that Article 21 could be suspended by an ordinary Act of Parliament without judicial review at all",
        3: "It restricted Article 21 to protection against physical restraint alone, excluding other personal liberties",
    },
    'pol-fr-006': {
        0: "They are enforceable in a court of law exactly like Fundamental Rights, with identical legal remedies",
        1: "They are non-justiciable, yet declared fundamental in governance, with a duty on the state to apply them",
        2: "They are enforceable solely in the Supreme Court, and never in any High Court whatsoever",
        3: "They automatically override any Fundamental Right they conflict with, without any court ruling at all",
    },
    'pol-fr-007': {
        0: "Any law made by a state legislature, regardless of subject matter, from challenge under Article 14 entirely",
        1: "Laws implementing DPSPs under Article 39(b)/(c), shielding them from challenge under Articles 14 or 19",
        2: "The Fundamental Duties under Article 51A, making them judicially enforceable for the very first time",
        3: "Personal laws of religious communities, exempting them completely from all constitutional scrutiny",
    },
    'pol-fr-014': {
        0: "That Parliament has absolutely no power whatsoever to amend Part III under any circumstances at all",
        1: "That extending DPSP primacy over Articles 14 and 19 to every Directive Principle broke the FR-DPSP balance, part of the basic structure",
        2: "That the 42nd Amendment was procedurally invalid, having not been passed by the required special majority",
        3: "That Directive Principles besides Article 39(b) and (c) simply do not exist anywhere in the Constitution",
    },
},
'polity_batch_07_constitutional_statutory_bodies.json': {
    'pol-body-004': {
        0: "Once in 10 years; its role is to draft the Union Budget on behalf of the Finance Ministry each year",
        1: "Once in 2 years; its role is to fix the salaries of All India Service officers across the country",
        2: "Only once, at the Constitution's commencement, with no provision anywhere for its reconstitution",
        3: "Once in 5 years; to recommend how net tax proceeds are shared between the Union and the states",
    },
    'pol-body-006': {
        0: "It is a constitutional body, created directly by a specific Constitutional Amendment Act",
        1: "It is a statutory body, created by a dedicated Act of Parliament establishing its powers",
        2: "It is neither constitutional nor statutory -- set up by Cabinet resolution, like the Planning Commission before it",
        3: "It is a quasi-judicial body holding powers broadly equivalent to those of a civil court",
    },
    'pol-body-007': {
        0: "It is a permanent constitutional body functioning under its own dedicated Article of the Constitution",
        1: "It is a permanent statutory body, established once and for all by its own standing Act of Parliament",
        2: "It is non-statutory, periodically reconstituted by Law Ministry order, with no continuous existence",
        3: "It is a specialized Supreme Court bench dedicated exclusively to hearing law-reform references",
    },
    'pol-body-008': {
        0: "The 89th Amendment, 2003, splitting the combined SC/ST Commission into Article 338 (SC) and new Article 338A (ST) bodies",
        1: "The original 1950 Constitution, which provided wholly separate SC and ST commissions from the very outset",
        2: "The 42nd Amendment Act, 1976, which first created any commission for SCs or STs at all",
        3: "A Supreme Court directive in the Indra Sawhney case, mandating that the commission be created",
    },
    'pol-body-009': {
        0: "It was created directly by the Constitution in 1950 and has stayed a constitutional body ever since then",
        1: "It began in 1964 as a non-statutory body (Santhanam Committee's idea), gaining statutory status only via the CVC Act, 2003",
        2: "It was a statutory body from its 1964 inception, later upgraded to full constitutional status in 2003",
        3: "It has always stayed purely non-statutory, like NITI Aayog and the Law Commission, with no status change ever",
    },
},
'polity_batch_08_schedules_special_provisions.json': {
    'pol-sch-004': {
        0: "That the Ninth Schedule itself is wholly unconstitutional and must be struck from the Constitution entirely",
        1: "That solely land-reform laws can validly be added to the Ninth Schedule from that point forward",
        2: "That state legislatures, unlike Parliament, can no longer add any law to the Ninth Schedule at all",
        3: "That laws added to the Ninth Schedule after 24 April 1973 stay open to basic-structure judicial review",
    },
},
'polity_batch_09_centre_state_emergency.json': {
    'pol-cse-009': {
        0: "A duty to consult the Inter-State Council before invoking any Emergency provision whatsoever",
        1: "A duty to protect states against aggression and internal disturbance, ensuring constitutional governance",
        2: "A duty to compensate a state financially for any period it spends under President's Rule",
        3: "A duty to hold fresh state elections within 3 months of any national general election taking place",
    },
},
'polity_batch_11_political_parties_elections.json': {
    'pol-pty-001': {
        0: "Winning 6% of valid votes in 4+ states, plus at least 4 Lok Sabha seats won from any state(s)",
        1: "Having a registered membership of at least 10 lakh individuals spread across the country",
        2: "Contesting elections in at least 20 states, regardless of vote share or seats actually won",
        3: "Being founded at least 25 years before the general election in which recognition is sought",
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
