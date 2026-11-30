-- 0052  PYQ Practice: CSAT Quantitative Aptitude, and CSAT marking in timed tests.
--
-- Data: one row in pyq_subjects ('csat-quant') and seventeen in pyq_topics. The
-- questions themselves are loaded separately into public.prelims_pyqs under
-- subject 'csat-quant' (UPSC CSE Paper II 2012-2025, CDS 2019-2023, CAPF 2014-2023).
-- Logical Reasoning and Reading Comprehension follow as their own subjects.
--
-- Function: pyq_finish now scores a set by the paper it practises. CSAT (any
-- subject whose code starts with 'csat') is +2.5 for a right answer and minus a
-- third of that for a wrong one, as in Paper II; everything else stays +2 / -2/3.

insert into public.pyq_subjects (code, name, name_hi, blurb, blurb_hi, sort_order, free_count) values
  ('csat-quant', 'CSAT: Quantitative Aptitude', 'सीसैट: मात्रात्मक अभियोग्यता',
   'Numbers and remainders, percentages, profit and interest, ratio and averages, work, speed and distance, counting and probability, algebra, geometry, data interpretation and data sufficiency.',
   'संख्याएँ और शेषफल, प्रतिशत, लाभ और ब्याज, अनुपात और औसत, कार्य, चाल और दूरी, गणना और प्रायिकता, बीजगणित, ज्यामिति, आँकड़ा व्याख्या और डेटा पर्याप्तता।', 90, 10)
on conflict (code) do nothing;

insert into public.pyq_topics (subject_code, code, name, name_hi, sort_order) values
  ('csat-quant', 'numbers',   'Numbers, Divisibility & Remainders',       'संख्याएँ, विभाज्यता और शेषफल', 10),
  ('csat-quant', 'digits',    'Digits & Number Puzzles',                  'अंक और संख्या पहेलियाँ', 20),
  ('csat-quant', 'algebra',   'Algebra, Equations & Series',              'बीजगणित, समीकरण और श्रेणी', 30),
  ('csat-quant', 'percent',   'Percentages',                              'प्रतिशत', 40),
  ('csat-quant', 'profit',    'Profit, Loss & Discount',                  'लाभ, हानि और छूट', 50),
  ('csat-quant', 'interest',  'Simple & Compound Interest',               'साधारण और चक्रवृद्धि ब्याज', 60),
  ('csat-quant', 'ratio',     'Ratio, Proportion & Partnership',          'अनुपात, समानुपात और साझेदारी', 70),
  ('csat-quant', 'averages',  'Averages & Ages',                          'औसत और आयु', 80),
  ('csat-quant', 'mixtures',  'Mixtures & Alligation',                    'मिश्रण और एलिगेशन', 90),
  ('csat-quant', 'work',      'Time & Work, Pipes',                       'समय और कार्य, नल', 100),
  ('csat-quant', 'speed',     'Speed, Time & Distance',                   'चाल, समय और दूरी', 110),
  ('csat-quant', 'clocks',    'Clocks & Calendars',                       'घड़ी और कैलेंडर', 120),
  ('csat-quant', 'counting',  'Counting, Arrangements & Probability',     'गणना, क्रमचय और प्रायिकता', 130),
  ('csat-quant', 'sets',      'Sets & Venn Diagrams',                     'समुच्चय और वेन आरेख', 140),
  ('csat-quant', 'geometry',  'Geometry, Mensuration & Directions',       'ज्यामिति, क्षेत्रमिति और दिशाएँ', 150),
  ('csat-quant', 'di',        'Data Interpretation',                      'आँकड़ा व्याख्या', 160),
  ('csat-quant', 'ds',        'Data Sufficiency',                         'डेटा पर्याप्तता', 170)
on conflict (subject_code, code) do nothing;

/* The end of a set. In a test the answers arrive together and are recorded
   here; in practice they were recorded one by one, so only the result is kept.
   Scoring follows the paper: GS +2 for a right answer, CSAT +2.5; minus a third
   of that for a wrong one, nothing for a skip. */
create or replace function public.pyq_finish(p_mode text, p_title text, p_filters jsonb, p_items jsonb, p_seconds integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  it jsonb;
  v_id uuid;
  v_choice text;
  v_answer text;
  v_total int := 0; v_right int := 0; v_wrong int := 0; v_skip int := 0;
  v_plus numeric := case when coalesce(p_filters ->> 'subject', '') like 'csat%' then 2.5 else 2 end;
  v_score numeric; v_session uuid;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'reason', 'not_signed_in'); end if;
  if p_mode not in ('practice', 'test') then return jsonb_build_object('ok', false, 'reason', 'bad_mode'); end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 200 then
    return jsonb_build_object('ok', false, 'reason', 'bad_items');
  end if;

  for it in select * from jsonb_array_elements(p_items) loop
    begin v_id := (it ->> 'id')::uuid; exception when others then continue; end;
    if not public.pyq_can_read(v_id) then continue; end if;
    select answer into v_answer from public.prelims_pyqs where id = v_id;
    v_choice := nullif(lower(coalesce(it ->> 'choice', '')), '');
    v_total := v_total + 1;
    if v_choice is null then v_skip := v_skip + 1;
    elsif v_choice = v_answer then v_right := v_right + 1;
    else v_wrong := v_wrong + 1; end if;
    if p_mode = 'test' and v_choice is not null then
      insert into public.prelims_pyq_answers as x (user_id, question_id, choice, is_correct, first_correct)
      values (v_uid, v_id, v_choice, v_choice = v_answer, v_choice = v_answer)
      on conflict (user_id, question_id) do update
        set choice = excluded.choice, is_correct = excluded.is_correct,
            attempts = x.attempts + 1, updated_at = now();
    end if;
  end loop;

  if v_total = 0 then return jsonb_build_object('ok', false, 'reason', 'nothing_readable'); end if;
  v_score := round(v_right * v_plus - v_wrong * v_plus / 3, 2);
  insert into public.prelims_pyq_sessions (user_id, mode, title, filters, total, correct, wrong, skipped, score, max_score, seconds)
  values (v_uid, p_mode, left(p_title, 160), coalesce(p_filters, '{}'::jsonb), v_total, v_right, v_wrong, v_skip,
          v_score, v_total * v_plus, greatest(coalesce(p_seconds, 0), 0))
  returning id into v_session;
  return jsonb_build_object('ok', true, 'id', v_session, 'total', v_total, 'correct', v_right,
                            'wrong', v_wrong, 'skipped', v_skip, 'score', v_score, 'max', v_total * v_plus);
end;
$$;
revoke execute on function public.pyq_finish(text, text, jsonb, jsonb, integer) from public, anon;
grant execute on function public.pyq_finish(text, text, jsonb, jsonb, integer) to authenticated, service_role;
