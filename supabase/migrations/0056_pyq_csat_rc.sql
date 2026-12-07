-- 0056  PYQ Practice: CSAT Reading Comprehension.
--
-- Data: one row in pyq_subjects ('csat-rc') and eight in pyq_topics. Topics follow the
-- question type UPSC asks about each passage. The questions are loaded separately into
-- public.prelims_pyqs under subject 'csat-rc' (UPSC CSE Paper II 2012-2026). Timed tests
-- score it like Paper II (+2.5 / -0.83): pyq_finish treats any subject code starting
-- with 'csat' that way (0052).

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('csat-rc', 'CSAT: Reading Comprehension', 'सीसैट: बोधगम्यता',
   'Passages as UPSC sets them: the central idea, assumptions, inferences and implications, the author''s view, details and meanings, and interpersonal and communication skills.',
   'यूपीएससी जैसे गद्यांश: केंद्रीय विचार, पूर्वधारणाएँ, अनुमान और निहितार्थ, लेखक का दृष्टिकोण, तथ्य और अर्थ, तथा पारस्परिक और संप्रेषण कौशल।', 94, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('csat-rc', 'central-idea', 'Central Idea, Crux & Message', 'केंद्रीय विचार, सार और संदेश', 10),
  ('csat-rc', 'assumptions', 'Assumptions', 'पूर्वधारणाएँ', 20),
  ('csat-rc', 'inference', 'Logical Inferences & Conclusions', 'तार्किक अनुमान और निष्कर्ष', 30),
  ('csat-rc', 'implication', 'Implications, Corollaries & Suggestions', 'निहितार्थ, उपसिद्धांत और सुझाव', 40),
  ('csat-rc', 'author', 'Author''s View, Tone & Purpose', 'लेखक का दृष्टिकोण, लहजा और उद्देश्य', 50),
  ('csat-rc', 'detail', 'Facts & Details from the Passage', 'गद्यांश से तथ्य और विवरण', 60),
  ('csat-rc', 'meaning', 'Words, Phrases & Meanings', 'शब्द, वाक्यांश और अर्थ', 70),
  ('csat-rc', 'communication', 'Interpersonal & Communication Skills', 'पारस्परिक और संप्रेषण कौशल', 80)
on conflict (subject_code, code) do nothing;
