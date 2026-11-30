-- 0048  PYQ Practice: Indian Polity subject and its topics.
--
-- Data only (no schema change): one row in pyq_subjects and sixteen in
-- pyq_topics. The questions themselves are loaded separately into
-- public.prelims_pyqs under subject 'polity'.

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('polity', 'Indian Polity', 'भारतीय राजव्यवस्था',
   'The making of the Constitution, rights and duties, Parliament, the executive, the courts, federalism, local government and constitutional bodies.',
   'संविधान निर्माण, अधिकार और कर्तव्य, संसद, कार्यपालिका, न्यायपालिका, संघवाद, स्थानीय शासन और संवैधानिक निकाय।', 40, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('polity', 'making',             'Making of the Constitution',              'संविधान का निर्माण', 10),
  ('polity', 'preamble',           'Preamble, Schedules & Salient Features',  'प्रस्तावना, अनुसूचियाँ एवं प्रमुख विशेषताएँ', 20),
  ('polity', 'citizenship',        'Citizenship',                             'नागरिकता', 30),
  ('polity', 'fundamental-rights', 'Fundamental Rights',                      'मौलिक अधिकार', 40),
  ('polity', 'dpsp-duties',        'Directive Principles & Fundamental Duties', 'नीति निदेशक तत्व एवं मौलिक कर्तव्य', 50),
  ('polity', 'amendment',          'Amendment & Basic Structure',             'संविधान संशोधन एवं मूल ढाँचा', 60),
  ('polity', 'emergency',          'Emergency Provisions',                    'आपातकालीन प्रावधान', 70),
  ('polity', 'federalism',         'Federalism & Centre-State Relations',     'संघवाद एवं केंद्र-राज्य संबंध', 80),
  ('polity', 'executive',          'Union & State Executive',                 'संघ एवं राज्य कार्यपालिका', 90),
  ('polity', 'parliament',         'Parliament & State Legislatures',         'संसद एवं राज्य विधानमंडल', 100),
  ('polity', 'judiciary',          'Judiciary',                               'न्यायपालिका', 110),
  ('polity', 'local-govt',         'Panchayats & Municipalities',             'पंचायत एवं नगरपालिकाएँ', 120),
  ('polity', 'special-areas',      'UTs, Scheduled & Tribal Areas',           'केंद्र शासित प्रदेश, अनुसूचित एवं जनजातीय क्षेत्र', 130),
  ('polity', 'bodies',             'Constitutional & Statutory Bodies',       'संवैधानिक एवं वैधानिक निकाय', 140),
  ('polity', 'elections',          'Elections & Political Parties',           'चुनाव एवं राजनीतिक दल', 150),
  ('polity', 'governance',         'Governance, Rights & Miscellany',         'शासन, अधिकार एवं विविध', 160)
on conflict do nothing;
