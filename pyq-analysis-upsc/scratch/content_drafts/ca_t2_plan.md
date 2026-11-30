# CA Test 2 (April–June 2026) — working plan

Window `2026-Q2`, concept prefix `ca-t2-`, date Sat 16 Jan 2027 9:30. Same subject split as CA 1: a Current Affairs 33, b Economy 16, c Polity 14, d Environment 9, e S&T 14, f History 6, g Geography 8. Format targets (docs/upsc-current-affairs-design.md): combos 55–60, counts 6–8, two-statement 10–12, List-I/II codes 5–6, negatives 3–5, SI/SI3 3, MCQ + chronology 8–10. Every fact verified against PIB / the official body; bank checked with bank_find before drafting (bank dump refreshed 2026-10-27, 5,115 rows).

Leads: 447 news/explainer items from 1 Apr–30 Jun 2026 (editorials dropped). Already in the bank, so use a new angle or drop: UNCLOS transit passage (CA1), IBCA, AMOC, ground-level ozone, biochar, three-stage nuclear programme, NFSA basics, coal gasification, ethanol blending, rooftop solar, Jan Vishwas 2023, online gaming Act 2025, Cabinet Mission, Mountbatten Plan, Kabul Provisional Government, Komagata Maru, Babur's artillery/tulughma, IWT neutral expert, SC strength basics, IIP basics, 106th Amendment basics, Tenth Schedule basics.

## f History (6)
1. First Panipat at 500 (21 Apr 1526): Babur — memoirs in Chagatai Turkish (Persian translation by Abdur Rahim Khan-i-Khanan under Akbar), invitation by Daulat Khan Lodi, title Padshah taken in 1507 (trap: after Panipat).
2. Haldighati at 450 (18 Jun 1576): Man Singh led the Mughal force; Hakim Khan Sur in Pratap's army; Pratap never recovered Chittor (Chavand).
3. Bhoodan at 75 (18 Apr 1951, Pochampally): Telangana peasant struggle context, Gramdan, Bihar Bhoodan Yagna Act.
4. Doordarshan at 50 as a body separate from AIR (1 Apr 1976): TV from 1959; Prasar Bharati Act 1990 / constituted 1997, statutory not constitutional.
5. Ambedkar as Labour Member (1942–46), May Day hook: 8-hour day (Indian Labour Conference, Nov 1942) and other labour measures.
6. Gates of Somnath (Ellenborough, 1842) — First Anglo-Afghan War; or a chronology.

## g Geography (8)
Zojila tunnel breakthrough; Aravalli as a dust barrier (new SC definition context); super El Niño and IOD (avoid the bank's basics); IMD block-level monsoon forecast; hanging glaciers in the Central Himalaya; Great Nicobar (Galathea Bay) — new angle; Seychelles / Colombo Security Conclave; Everest death zone (altitude physiology) or Kalpakkam location.

## e S&T (14)
PFBR first criticality at Kalpakkam (new facts only); Chernobyl at 40 (RBMK, INES 7); Artemis II; hantavirus; Ebola Bundibugyo (no vaccine); Qdenga (TAK-003); PCOS renamed; Quantum Reference Facility (Amaravati); orbital data-centre satellite; SFDR ramjet; helicopter-launched naval anti-ship missile; Cell Broadcast emergency alerts; gene-drive mosquitoes; SMILE (ESA–CAS) magnetosphere mission.

## d Environment (9)
Big Cat Summit (June, new facts); Western Ghats ESA notification; heat and ozone (new angle); Marine Spatial Plan, Odisha; Himalayan oaks; barn swallows in Manipur; plastic waste rule changes; COP33 bid withdrawn (COP rotation); invasive species.

## c Polity (14)
SC strength ordinance 33→37 (Art. 123/124); right to walk on footpaths (Art. 21); right to be forgotten (Delhi HC); Tenth Schedule para 4 mergers (RS members); women's reservation amendment Bill (delinking); Puducherry vs Delhi vs J&K; Amaravati Bill; Transgender Persons Amendment Act 2026; FCRA amendment; sedition/124A ruling; creamy layer; Sabarimala nine-judge reference; passport and citizenship proof; draft SC rules on AI.

## b Economy (16)
New IIP series (base 2022-23); NFHS-6 findings; MPC June decision; India sixth-largest (IMF WEO April 2026); rupee and RBI intervention; NFSA amendment (7 kg); sugar export ban; marine insurance pool; India–NZ FTA; India–UK critical minerals observatory; India–US rare earths; net FDI; National Health Accounts; Jan Vishwas 2.0; E100/E27; 1969 bank nationalisation.

## a Current Affairs (33)
UAE exits OPEC/OPEC+; IAFS-IV (New Delhi); India–Russia RELOS and India's logistics pacts; India–China delimitation talks (SR mechanism); India–Italy and IMEC; India–UAE (I2U2, CEPA); UNIFIL drawdown and Indian peacekeepers; Act East and Vietnam; SIPRI Yearbook (new angle); Operation Sindoor at one; third SSBN; Navy inductions; exercises (MX); CDS appointment; NCRB Crime in India; 112 ERSS; CBSE three-language rule; World Press Freedom Index / Gender Gap / Global Peace Index (MX with publishers not used in CA1); FIFA World Cup 2026 (48 teams); Thomas & Uber Cup; awards (Pulitzer, International Booker, Pritzker, Abel); state elections 2026.

## Status (2026-10-27)
- Built: f History 6, g Geography 8, e S&T 14, d Environment 7 (35 rows). Each part built and overlap-scanned at threshold 3.
- Environment cut to 7 (bank already holds WED basics, consensus at COPs, COP8 Delhi, IBCA, plastic ban basics, ozone, GBF 30x30; the Big Cat Summit was postponed; the Western Ghats seventh draft and the Ramsar 101st-103rd fall outside the window). Current Affairs therefore takes 35.
- Moved to part a (Defence): NASM-SR maiden salvo (May 2026, DRDO and Navy, helicopter-launched).
- Dropped after checking: Zojila (bank l3-t4), heat-wave criteria (bank env-heat-stress-wet-bulb, l3-t5), Aravalli dust study (no source; used the SC committee instead), SFDR (last test Feb 2026), orbital data centre launch (planned Q4 2026, framed as a plan), space debris (bank l3-t1), superposition (bank).
- Still to build: c Polity 14, b Economy 16, a Current Affairs 35; then ca_plan, ca_check, overlap at 5, setup branch (CA_DESC[1]), publish.

## Status (later, 2026-10-27)
- Built and scanned: f 6, g 8, e 14, d 7, c 14, b 14 = 63 rows (all `python ca_t2_X.py` build clean; overlap_scan 2 ca_t2 3 reviewed, real repeats replaced: Babur invitation, heat-wave criteria, sedition/BNS wording, superposition, debris).
- Part a takes 37 (International ~14, National ~8, Defence ~7, Indices/schemes ~4, Sports ~2, Awards/appointments ~2).
- Part a slate to verify (leads, Apr-Jun 2026): IAFS-IV (rescheduled?), India-Russia RELOS and logistics pacts, India-China delimitation talks/SR mechanism, India-Italy special strategic partnership + IMEC, India-UAE visit (I2U2/CEPA), Vietnam Act East, SIPRI Yearbook 2026, IWT CoA award rejected, US-Iran MoU / Islamabad talks, Quad, G7 2026 (Evian), NASM-SR (verified: maiden salvo from a naval helicopter, Bay of Bengal, early May 2026), third SSBN, Navy inductions (22 Jun), exercises (MX), CDS appointment, NCRB Crime in India, 112 ERSS, CISF fishing harbours, NAFIS app, CBSE three-language rule, state elections 2026, World Press Freedom Index / Gender Gap / Global Peace Index / SIPRI milex (MX publishers), FIFA World Cup 2026 (48 teams), Thomas/Uber Cup, Candidates 2026, International Booker 2026.

## Status (end of session, 2026-10-27)
- Built and scanned: a 16 (ca_t2_a.py), b 14, c 14, d 7, e 14, f 6, g 8 = 79 rows. Remaining: 21 rows in a new ca_t2_h.py (subject "Current Affairs", same topic constants as part a; ca_check/overlap_scan already load parts a-h).
- WebSearch hit its session limit (resets 2 am IST); verify every new lead before writing.
- Verified, not yet written:
  - CDS: Lt Gen N.S. Raja Subramani (Retd) named on 9 May 2026, took over on 30/31 May 2026 from Gen Anil Chauhan; third CDS; earlier Military Adviser in the NSCS (from Sept 2025) and Vice Chief of Army Staff (Jul 2024-Jul 2025). Static: post created Dec 2019; heads the Department of Military Affairs, Permanent Chairman of the Chiefs of Staff Committee, Principal Military Adviser to the Defence Minister; no operational command (bank l1-rev-chief-of-defence-staff has that, so avoid it).
  - US-Iran 'Islamabad MoU': in force 18 June 2026, Pakistan as mediator; Iran to reopen Hormuz, US to lift its naval blockade; 60 days of toll-free passage pending a nuclear deal.
- Leads still to verify for part h: SIPRI military expenditure (April 2026), Global Peace Index 2026, G7 Evian 2026, 112 ERSS, CISF and fishing harbours (29 May), police fingerprint app/NAFIS (20 Jun), maternal-child health platform (30 Jun), health checks for workers (8 May), IWT Court of Arbitration award rejected (17 May), Operation Sindoor at one, First Amendment at 75 (18 June 1951: Ninth Schedule, Art 15(4), Art 19(2) 'public order'; passed by the Provisional Parliament -- check bank first), Trump-Xi summit (May), Quad, state elections 2026 (results 4 May: BJP in West Bengal and Assam, UDF in Kerala, NDA in Puducherry; Tamil Nadu needs checking).
- Then: python l3_tools/ca_plan.py ca_t2 (set POS for MCQ/MX first: b indian-basket 2, a nasm-sr 0, a navy MX 3), rebuild all parts, ca_check ca_t2 ca-t2-, overlap_scan 2 ca_t2 5, CA_DESC[1] in upsc_series_setup.py, setup + publish SQL, verify, commit, push.

## Status (2026-10-28): PUBLISHED, commit 6099ff5
- Part h (21) written; truth counts rebalanced across parts (26 items rewritten); IBCA, senior-citizen age and solstice option replaced as bank repeats.
- Inserted 100 rows, setup + publish run; dated Sat 16 Jan 2027 09:30. DB = local build, 52 tests / 4,620 distinct.
- Next: CA3 (Jul-Sep 2026, Sat 13 Feb 2027).
