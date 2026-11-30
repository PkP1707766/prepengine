-- 0049  PYQ Practice: Indian Economy subject and its topics.
--
-- Data only (no schema change): one row in pyq_subjects and eighteen in
-- pyq_topics. Agriculture sits inside this subject as three topics (crops and
-- cropping patterns, farm inputs/prices/policy, irrigation and dams). The
-- questions themselves are loaded separately into public.prelims_pyqs under
-- subject 'economy'.

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('economy', 'Indian Economy', 'भारतीय अर्थव्यवस्था',
   'Planning and growth, national income, the budget and taxes, banking and markets, poverty and development, industry, the external sector and agriculture.',
   'योजना और संवृद्धि, राष्ट्रीय आय, बजट और कर, बैंकिंग और बाज़ार, गरीबी और विकास, उद्योग, बाह्य क्षेत्र और कृषि।', 50, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('economy', 'planning',           'Planning, NITI Aayog & Five-Year Plans',   'योजना, नीति आयोग एवं पंचवर्षीय योजनाएँ', 10),
  ('economy', 'growth',             'Growth, Development & Sustainability',     'आर्थिक संवृद्धि, विकास एवं सततता', 20),
  ('economy', 'national-income',    'National Income & Accounting',             'राष्ट्रीय आय एवं लेखांकन', 30),
  ('economy', 'micro',              'Economic Theory: Micro & Macro Basics',    'आर्थिक सिद्धांत: सूक्ष्म एवं समष्टि मूल बातें', 40),
  ('economy', 'public-finance',     'Budget, Deficits & Public Finance',        'बजट, घाटे एवं सार्वजनिक वित्त', 50),
  ('economy', 'taxation',           'Taxation & GST',                           'कराधान एवं जीएसटी', 60),
  ('economy', 'banking',            'Banking & Financial Institutions',         'बैंकिंग एवं वित्तीय संस्थाएँ', 70),
  ('economy', 'monetary',           'Money, Monetary Policy & Inflation',       'मुद्रा, मौद्रिक नीति एवं मुद्रास्फीति', 80),
  ('economy', 'capital-market',     'Capital Markets & Insurance',              'पूँजी बाज़ार एवं बीमा', 90),
  ('economy', 'poverty-employment', 'Poverty & Employment',                     'गरीबी एवं रोज़गार', 100),
  ('economy', 'human-development',  'Human Development & Demography',           'मानव विकास एवं जनांकिकी', 110),
  ('economy', 'schemes',            'Government Schemes & Social Sector',       'सरकारी योजनाएँ एवं सामाजिक क्षेत्र', 120),
  ('economy', 'industry',           'Industry, MSME & Infrastructure',          'उद्योग, एमएसएमई एवं अवसंरचना', 130),
  ('economy', 'external',           'Balance of Payments, Forex & Trade',       'भुगतान संतुलन, विदेशी मुद्रा एवं व्यापार', 140),
  ('economy', 'institutions',       'International Economic Organisations',     'अंतरराष्ट्रीय आर्थिक संगठन', 150),
  ('economy', 'agri-crops',         'Crops & Cropping Patterns',                'फसलें एवं फसल प्रतिरूप', 160),
  ('economy', 'agri-policy',        'Farm Inputs, Prices & Agricultural Policy', 'कृषि आगत, मूल्य एवं कृषि नीति', 170),
  ('economy', 'irrigation',         'Irrigation, Dams & River Projects',        'सिंचाई, बाँध एवं नदी परियोजनाएँ', 180)
on conflict do nothing;
