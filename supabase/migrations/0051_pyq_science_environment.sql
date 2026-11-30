-- 0051  PYQ Practice: Science & Technology and Environment subjects, with their topics.
--
-- Data only (no schema change): two rows in pyq_subjects and twenty-seven in
-- pyq_topics. The questions themselves are loaded separately into
-- public.prelims_pyqs under subjects 'science' and 'environment'. Science runs
-- from physics, chemistry and biology through health, biotechnology, space,
-- defence and information technology; Environment from ecology and biodiversity
-- through protected areas, pollution and energy to climate and the international
-- and Indian framework of conventions, laws and institutions.

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('science', 'Science & Technology', 'विज्ञान एवं प्रौद्योगिकी',
   'Physics, chemistry and biology, health and diseases, biotechnology, space, defence, IT and cyber, and energy and new materials.',
   'भौतिकी, रसायन और जीवविज्ञान, स्वास्थ्य और रोग, जैव प्रौद्योगिकी, अंतरिक्ष, रक्षा, आईटी और साइबर, तथा ऊर्जा और नए पदार्थ।', 70, 10),
  ('environment', 'Environment & Ecology', 'पर्यावरण एवं पारिस्थितिकी',
   'Ecology and ecosystems, biodiversity and protected areas, pollution, clean energy, climate change and ozone, and the conventions, laws and institutions that govern them.',
   'पारिस्थितिकी और पारितंत्र, जैव विविधता और संरक्षित क्षेत्र, प्रदूषण, स्वच्छ ऊर्जा, जलवायु परिवर्तन और ओज़ोन, तथा उन्हें संचालित करने वाले सम्मेलन, कानून और संस्थाएँ।', 80, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('science', 'physics-mechanics',      'Physics: Motion, Force, Gravitation & Matter',   'भौतिकी: गति, बल, गुरुत्वाकर्षण एवं पदार्थ', 10),
  ('science', 'physics-heat-sound',     'Heat, Thermodynamics & Sound',                   'ऊष्मा, ऊष्मागतिकी एवं ध्वनि', 20),
  ('science', 'physics-light',          'Light, Optics & Electromagnetic Waves',          'प्रकाश, प्रकाशिकी एवं विद्युत-चुंबकीय तरंगें', 30),
  ('science', 'physics-electricity',    'Electricity, Magnetism & Electronics',           'विद्युत, चुंबकत्व एवं इलेक्ट्रॉनिक्स', 40),
  ('science', 'nuclear-atomic',         'Atoms, Radioactivity & Nuclear Energy',          'परमाणु, रेडियोधर्मिता एवं नाभिकीय ऊर्जा', 50),
  ('science', 'chem-matter',            'Matter, Atoms & Chemical Reactions',             'पदार्थ, परमाणु एवं रासायनिक अभिक्रियाएँ', 60),
  ('science', 'chem-acids-metals',      'Acids, Bases, Metals & Alloys',                  'अम्ल, क्षार, धातुएँ एवं मिश्रधातुएँ', 70),
  ('science', 'chem-everyday',          'Carbon, Fuels, Polymers & Everyday Chemistry',   'कार्बन, ईंधन, बहुलक एवं दैनिक जीवन का रसायन', 80),
  ('science', 'bio-cell-genetics',      'Cell Biology, Genetics & Living World',          'कोशिका जीवविज्ञान, आनुवंशिकी एवं जीव जगत', 90),
  ('science', 'bio-plants',             'Plant Science & Agricultural Science',           'वनस्पति विज्ञान एवं कृषि विज्ञान', 100),
  ('science', 'bio-human-body',         'Human Body, Nutrition & Vitamins',               'मानव शरीर, पोषण एवं विटामिन', 110),
  ('science', 'bio-diseases',           'Diseases, Vaccines & Public Health',             'रोग, टीके एवं जन-स्वास्थ्य', 120),
  ('science', 'biotechnology',          'Biotechnology & Genetic Engineering',            'जैव प्रौद्योगिकी एवं आनुवंशिक अभियांत्रिकी', 130),
  ('science', 'space-tech',             'Space, Satellites & Astronomy',                  'अंतरिक्ष, उपग्रह एवं खगोल', 140),
  ('science', 'defence-tech',           'Defence Technology, Missiles & Drones',          'रक्षा प्रौद्योगिकी, मिसाइलें एवं ड्रोन', 150),
  ('science', 'it-cyber-emerging',      'Computers, IT, Cyber & Emerging Technologies',   'कंप्यूटर, आईटी, साइबर एवं उभरती प्रौद्योगिकियाँ', 160),
  ('science', 'energy-materials-nano',  'Energy Technology, Nanotechnology & Materials',  'ऊर्जा प्रौद्योगिकी, नैनो-प्रौद्योगिकी एवं पदार्थ', 170),
  ('science', 'sci-general',            'Scientists, Institutions & General Science',     'वैज्ञानिक, संस्थाएँ एवं सामान्य विज्ञान', 180),

  ('environment', 'ecology-ecosystems',       'Ecology, Ecosystems & Food Chains',             'पारिस्थितिकी, पारितंत्र एवं खाद्य शृंखलाएँ', 10),
  ('environment', 'biodiversity-species',     'Biodiversity, Species & Hotspots',              'जैव विविधता, प्रजातियाँ एवं हॉटस्पॉट', 20),
  ('environment', 'protected-areas',          'Protected Areas, Wetlands & Wildlife Sites',    'संरक्षित क्षेत्र, आर्द्रभूमियाँ एवं वन्यजीव स्थल', 30),
  ('environment', 'pollution',                'Air, Water, Soil & Noise Pollution',            'वायु, जल, मृदा एवं ध्वनि प्रदूषण', 40),
  ('environment', 'waste-renewable-energy',   'Waste Management, Renewable Energy & Biofuels', 'अपशिष्ट प्रबंधन, नवीकरणीय ऊर्जा एवं जैव ईंधन', 50),
  ('environment', 'climate-ozone',            'Climate Change, Ozone & Natural Hazards',       'जलवायु परिवर्तन, ओज़ोन एवं प्राकृतिक आपदाएँ', 60),
  ('environment', 'intl-conventions',         'International Conventions, Summits & Funds',    'अंतरराष्ट्रीय सम्मेलन, शिखर वार्ताएँ एवं कोष', 70),
  ('environment', 'env-laws-institutions',    'Environmental Laws, Policies & Institutions',   'पर्यावरण कानून, नीतियाँ एवं संस्थाएँ', 80),
  ('environment', 'sustainable-development',  'Sustainable Development & Environmental Ideas', 'सतत विकास एवं पर्यावरणीय अवधारणाएँ', 90)
on conflict do nothing;
