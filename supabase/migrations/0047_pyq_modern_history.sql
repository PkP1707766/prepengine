-- 0047  PYQ Practice: Modern History subject and its topics.
--
-- Data only (no schema change): one row in pyq_subjects and thirteen in
-- pyq_topics. The questions themselves are loaded separately into
-- public.prelims_pyqs under subject 'modern'.

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('modern', 'Modern History', 'आधुनिक भारत का इतिहास',
   'From the European companies and 1857 to the national movement, the constitutional acts and Independence.',
   'यूरोपीय कंपनियों और 1857 से राष्ट्रीय आंदोलन, संवैधानिक अधिनियमों और स्वतंत्रता तक।', 25, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('modern', 'europeans',       'Advent of the Europeans',                 'यूरोपीयों का आगमन', 10),
  ('modern', 'expansion',       'British Expansion & Indian States',       'ब्रिटिश विस्तार एवं भारतीय राज्य', 20),
  ('modern', 'revolt-1857',     'Revolt of 1857',                          '1857 का विद्रोह', 30),
  ('modern', 'reform',          'Socio-Religious Reform',                  'सामाजिक-धार्मिक सुधार', 40),
  ('modern', 'peasant-tribal',  'Peasant, Tribal & Labour Movements',      'किसान, जनजातीय एवं श्रमिक आंदोलन', 50),
  ('modern', 'early-national',  'Early Nationalism (1885–1918)',           'प्रारंभिक राष्ट्रवाद (1885–1918)', 60),
  ('modern', 'revolutionaries', 'Revolutionaries',                         'क्रांतिकारी आंदोलन', 70),
  ('modern', 'gandhian',        'Gandhian Era & Mass Movements',           'गांधी युग एवं जन आंदोलन', 80),
  ('modern', 'independence',    'Towards Independence & Partition',        'स्वतंत्रता एवं विभाजन की ओर', 90),
  ('modern', 'constitutional',  'Constitutional Development',              'संवैधानिक विकास', 100),
  ('modern', 'administration',  'Administration & Economy',                'प्रशासन एवं अर्थव्यवस्था', 110),
  ('modern', 'press-education', 'Press & Education',                       'प्रेस एवं शिक्षा', 120),
  ('modern', 'personalities',   'Personalities, Books & Miscellany',       'व्यक्तित्व, पुस्तकें एवं विविध', 130)
on conflict do nothing;
