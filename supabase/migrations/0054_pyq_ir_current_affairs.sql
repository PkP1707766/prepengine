-- 0054  PYQ Practice: International Relations & Current Affairs.
--
-- Data: one row in pyq_subjects ('ir-ca') and six in pyq_topics. It takes the
-- Prelims questions that sit in none of the nine GS subjects: India and its
-- neighbours, regional groupings, the UN and international bodies, bilateral
-- visits, defence and internal security, awards and sports. The questions are
-- loaded separately into public.prelims_pyqs (first: UPSC CSE Prelims 2026).
-- Three questions are free to start with; the count is editable in admin.

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('ir-ca', 'International Relations & Current Affairs', 'अंतरराष्ट्रीय संबंध एवं समसामयिकी',
   'India and its neighbours, regional groupings and connectivity, the UN and international organisations, bilateral visits and agreements, defence and internal security, awards and sports.',
   'भारत और पड़ोसी देश, क्षेत्रीय समूह और संपर्क परियोजनाएँ, संयुक्त राष्ट्र और अंतरराष्ट्रीय संगठन, द्विपक्षीय यात्राएँ और समझौते, रक्षा और आंतरिक सुरक्षा, पुरस्कार और खेल।', 85, 3)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('ir-ca', 'ir-neighbourhood', 'India & its Neighbours',           'भारत और पड़ोसी देश', 10),
  ('ir-ca', 'ir-groupings',     'Regional Groupings & Connectivity', 'क्षेत्रीय समूह और संपर्क परियोजनाएँ', 20),
  ('ir-ca', 'ir-un',            'UN & International Organisations',  'संयुक्त राष्ट्र और अंतरराष्ट्रीय संगठन', 30),
  ('ir-ca', 'ir-bilateral',     'Bilateral Visits & Agreements',     'द्विपक्षीय यात्राएँ और समझौते', 40),
  ('ir-ca', 'defence-security', 'Defence & Internal Security',       'रक्षा और आंतरिक सुरक्षा', 50),
  ('ir-ca', 'awards-sports',    'Awards, Sports & Personalities',    'पुरस्कार, खेल और व्यक्तित्व', 60)
on conflict (subject_code, code) do nothing;
