-- 0050  PYQ Practice: Geography subject and its topics.
--
-- Data only (no schema change): one row in pyq_subjects and twenty-three in
-- pyq_topics. The questions themselves are loaded separately into
-- public.prelims_pyqs under subject 'geography'. Topics run from the physical
-- basis (universe, Earth, oceans, atmosphere) through India's physical setting
-- and economic geography to world regional geography.

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('geography', 'Geography', 'भूगोल',
   'The universe and the Earth, landforms, oceans and climate, India''s physical setting, resources and industry, and world regional geography.',
   'ब्रह्मांड और पृथ्वी, स्थलरूप, महासागर और जलवायु, भारत का भौतिक परिवेश, संसाधन और उद्योग तथा विश्व का क्षेत्रीय भूगोल।', 60, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('geography', 'universe-solar-system',    'Universe, Solar System & Origin of Earth',        'ब्रह्मांड, सौरमंडल एवं पृथ्वी की उत्पत्ति', 10),
  ('geography', 'earth-motions-time',       'Earth''s Motions, Latitude, Longitude, Time & Maps', 'पृथ्वी की गतियाँ, अक्षांश-देशांतर, समय एवं मानचित्र', 20),
  ('geography', 'earth-interior-tectonics', 'Earth''s Interior & Plate Tectonics',            'पृथ्वी की आंतरिक संरचना एवं प्लेट विवर्तनिकी', 30),
  ('geography', 'rocks-weathering',         'Rocks, Minerals & Weathering',                   'चट्टानें, खनिज एवं अपक्षय', 40),
  ('geography', 'volcanoes-earthquakes',    'Volcanoes & Earthquakes',                        'ज्वालामुखी एवं भूकंप', 50),
  ('geography', 'landforms',                'Landforms & Geomorphic Processes',               'स्थलरूप एवं भू-आकृतिक प्रक्रियाएँ', 60),
  ('geography', 'ocean-relief-salinity',    'Ocean Relief, Temperature & Salinity',           'महासागरीय उच्चावच, ताप एवं लवणता', 70),
  ('geography', 'ocean-currents-tides',     'Ocean Currents, Waves & Tides',                  'महासागरीय धाराएँ, तरंगें एवं ज्वार-भाटा', 80),
  ('geography', 'atmosphere-winds',         'Atmosphere, Heat, Pressure & Winds',             'वायुमंडल, ताप, दाब एवं पवनें', 90),
  ('geography', 'weather-precipitation',    'Clouds, Precipitation, Cyclones & Weather',      'बादल, वर्षण, चक्रवात एवं मौसम', 100),
  ('geography', 'climates-biomes',          'World Climates & Natural Vegetation',            'विश्व की जलवायु एवं प्राकृतिक वनस्पति', 110),
  ('geography', 'india-physiography',       'India: Location & Physiography',                 'भारत: अवस्थिति एवं भू-आकृति', 120),
  ('geography', 'india-drainage',           'India: Rivers, Lakes & Drainage',                'भारत: नदियाँ, झीलें एवं अपवाह', 130),
  ('geography', 'india-climate',            'India: Climate & Monsoon',                       'भारत: जलवायु एवं मानसून', 140),
  ('geography', 'india-soils-vegetation',   'India: Soils, Forests & Vegetation',             'भारत: मृदा, वन एवं वनस्पति', 150),
  ('geography', 'minerals-energy',          'Minerals & Energy Resources',                    'खनिज एवं ऊर्जा संसाधन', 160),
  ('geography', 'agriculture',              'Agriculture & Plantation Crops',                 'कृषि एवं रोपण फसलें', 170),
  ('geography', 'industries',               'Industries & Industrial Regions',                'उद्योग एवं औद्योगिक प्रदेश', 180),
  ('geography', 'ports-transport',          'Ports, Transport & Trade Routes',                'बंदरगाह, परिवहन एवं व्यापार मार्ग', 190),
  ('geography', 'population-tribes',        'Population, Tribes & Settlements',               'जनसंख्या, जनजातियाँ एवं बस्तियाँ', 200),
  ('geography', 'world-countries',          'World Countries, Borders & Capitals',            'विश्व के देश, सीमाएँ एवं राजधानियाँ', 210),
  ('geography', 'seas-straits-islands',     'Seas, Straits, Islands & Coral Reefs',           'सागर, जलडमरूमध्य, द्वीप एवं प्रवाल भित्तियाँ', 220),
  ('geography', 'world-physical',           'World Mountains, Deserts & Rivers',              'विश्व के पर्वत, मरुस्थल एवं नदियाँ', 230)
on conflict do nothing;
