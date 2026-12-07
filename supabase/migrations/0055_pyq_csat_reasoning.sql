-- 0055  PYQ Practice: CSAT Logical Reasoning & Analytical Ability.
--
-- Data: one row in pyq_subjects ('csat-reasoning') and seventeen in pyq_topics.
-- The questions are loaded separately into public.prelims_pyqs under subject
-- 'csat-reasoning' (UPSC CSE Paper II 2012-2025, CAPF 2014-2023, CDS 2020-2023).
-- Timed tests score it like Paper II (+2.5 / -0.83): pyq_finish already treats any
-- subject whose code starts with 'csat' that way (0052).

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('csat-reasoning', 'CSAT: Logical Reasoning', 'सीसैट: तार्किक क्षमता',
   'Series and coding, blood relations and directions, ranking and arrangements, puzzles, calendars, syllogisms and critical reasoning, data sufficiency, cubes, figure puzzles and counting.',
   'श्रेणी और कूट-लेखन, रक्त संबंध और दिशा, क्रम और व्यवस्था, पहेलियाँ, कैलेंडर, न्याय-वाक्य और आलोचनात्मक तर्क, डेटा पर्याप्तता, घन, आकृति पहेलियाँ और गणना।', 92, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('csat-reasoning', 'series', 'Number & Letter Series', 'संख्या और अक्षर श्रेणी', 10),
  ('csat-reasoning', 'coding', 'Coding-decoding & Symbols', 'कूट-लेखन और प्रतीक', 20),
  ('csat-reasoning', 'number-puzzles', 'Number Puzzles & Missing Numbers', 'संख्या पहेलियाँ और लुप्त संख्या', 30),
  ('csat-reasoning', 'blood', 'Blood Relations', 'रक्त संबंध', 40),
  ('csat-reasoning', 'direction', 'Direction Sense & Distance', 'दिशा ज्ञान और दूरी', 50),
  ('csat-reasoning', 'ranking', 'Ranking, Ordering & Comparison', 'क्रम, स्थान और तुलना', 60),
  ('csat-reasoning', 'arrangement', 'Seating, Scheduling & Arrangements', 'बैठक, समय-सारणी और व्यवस्था', 70),
  ('csat-reasoning', 'puzzles', 'Analytical Puzzles, Grouping & Selection', 'विश्लेषणात्मक पहेलियाँ, समूह और चयन', 80),
  ('csat-reasoning', 'calendar', 'Calendars & Clocks', 'कैलेंडर और घड़ी', 90),
  ('csat-reasoning', 'ages', 'Ages & Arithmetic Reasoning', 'आयु और अंकगणितीय तर्क', 100),
  ('csat-reasoning', 'syllogism', 'Syllogisms & Logical Conclusions', 'न्याय-वाक्य और तार्किक निष्कर्ष', 110),
  ('csat-reasoning', 'critical', 'Statements, Assumptions & Inferences', 'कथन, पूर्वधारणा और अनुमान', 120),
  ('csat-reasoning', 'ds', 'Data Sufficiency', 'डेटा पर्याप्तता', 130),
  ('csat-reasoning', 'cubes', 'Cubes, Dice & Paper Folding', 'घन, पासा और कागज़ मोड़ना', 140),
  ('csat-reasoning', 'figures', 'Figure Series, Matrices & Embedded Figures', 'आकृति श्रेणी, मैट्रिक्स और अंतर्निहित आकृतियाँ', 150),
  ('csat-reasoning', 'counting', 'Counting Figures, Routes & Combinations', 'आकृतियों, मार्गों और संयोजनों की गणना', 160),
  ('csat-reasoning', 'venn', 'Venn Diagrams & Classification', 'वेन आरेख और वर्गीकरण', 170)
on conflict (subject_code, code) do nothing;
