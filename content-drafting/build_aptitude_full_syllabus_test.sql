-- BPSC Aptitude & Reasoning Full Syllabus test-build, adapted from
-- build_geography_full_syllabus_test.sql / build_polity_full_syllabus_test.sql.
-- Reasoning & Aptitude had 3 pre-existing INACTIVE dev-fixture rows (besides
-- these 150), so selecting by subject='Reasoning & Aptitude' + is_active=true
-- alone correctly picks up exactly these 150 rows -- no tag filter needed.
--
-- Same three-separate-statements rule applies (a data-modifying CTE can't see
-- another data-modifying CTE's writes in the same statement) -- do not chain
-- Parts 1/2/3 together.

-- ============================================================
-- PART 0 -- pre-flight check. Confirmed 0 active Reasoning & Aptitude rows
-- before insert, and 150 active rows after the bulk-insert, before Part 1.
-- ============================================================
-- select count(*) from public.questions where subject='Reasoning & Aptitude' and is_active;
-- >>> Confirmed 150 on 2026-09-12.

-- ============================================================
-- PART 1 -- build the test row.
-- ============================================================
with params as (
  select
    'Reasoning & Aptitude'::text                   as v_subject,
    'BPSC Aptitude & Reasoning Full Syllabus'::text as v_title,
    '5c58d0f4-045f-4f51-af36-fbaf21fc40e1'::uuid    as v_series_id,
    120::int                                        as v_duration_min
),
ordered as (
  select q.id, q.marks_correct
  from public.questions q, params p
  where q.subject = p.v_subject and q.is_active
  order by
    -- reviewability ordering only; shuffle_questions=true means students
    -- never see this stored order.
    case q.topic
      when 'Coding-Decoding' then 1
      when 'Direction Sense' then 2
      when 'Blood Relations' then 3
      when 'Clock Problems' then 4
      when 'Calendar' then 5
      when 'Number Series' then 6
      when 'Number & Matrix Puzzles' then 7
      when 'Odd One Out / Classification' then 8
      when 'Analogy' then 9
      when 'Logical Sequence of Words' then 10
      when 'Alphabet/Dictionary Order' then 11
      when 'Percentage & Profit-Loss' then 12
      when 'Ratio, Proportion & Mixture' then 13
      when 'Ages' then 14
      when 'Mensuration' then 15
      when 'Number System & Algebra' then 16
      when 'Permutation & Combination' then 17
      when 'Time, Speed & Distance' then 18
      when 'Time & Work' then 19
      when 'Venn Diagram / Set Theory' then 20
      when 'Statement & Argument-Based Logic' then 21
      when 'Symbol/Number Substitution' then 22
      when 'Figure Counting (Non-Verbal)' then 23
      when 'Seating Arrangement & Ranking' then 24
      else 99
    end,
    case q.difficulty when 'easy' then 1 when 'medium' then 2 when 'hard' then 3 else 9 end,
    q.created_at
),
agg as (
  select jsonb_agg(id::text) as ids, count(*) as n, sum(marks_correct) as total_marks from ordered
)
insert into public.tests (
  title, description, series_id, duration_min, sections,
  is_free, is_published, shuffle_questions, shuffle_options,
  total_questions, total_marks
)
select
  p.v_title,
  'Full-syllabus sectional mock covering skill-based Reasoning & Aptitude -- coding-decoding, direction sense, blood relations, clock & calendar problems, number series & matrix puzzles, verbal classification & word-based reasoning, percentage/profit-loss/ratio/ages, mensuration/number system/permutation-combination/time-speed-distance/time-work, and Venn diagrams/statement logic/symbol substitution/figure counting/seating arrangement. Adapted quality bar: multi-step reasoning depth, error-pattern-based distractors, and independently verified arithmetic throughout.',
  p.v_series_id,
  p.v_duration_min,
  jsonb_build_array(jsonb_build_object('id', gen_random_uuid()::text, 'name', p.v_subject, 'questionIds', agg.ids)),
  false,  -- is_free = false => "Paid students only"
  false,  -- is_published = false => draft; admin reviews & publishes manually
  true,   -- shuffle_questions
  true,   -- shuffle_options
  agg.n, agg.total_marks
from params p, agg
returning id, title, total_questions, total_marks;
-- >>> copy the returned `id` into Part 2 and Part 3 below as v_test_id.

-- ============================================================
-- PART 2 -- record the usage ledger (run AFTER Part 1 has committed).
-- ============================================================
insert into public.question_usages (question_id, test_id, blueprint_id, theme_group_id, concept_group_id)
select id, '<v_test_id>'::uuid, null, null, concept_group_id
from public.questions
where subject = 'Reasoning & Aptitude' and is_active
returning question_id;

-- ============================================================
-- PART 3 -- bump times_used / last_used_* (run AFTER Part 2 has committed --
-- its subquery counts rows in question_usages, which must already be visible).
-- ============================================================
update public.questions q
set times_used = (select count(*) from public.question_usages qu where qu.question_id = q.id),
    last_used_test_id = '<v_test_id>'::uuid,
    last_used_date = now()
where q.subject = 'Reasoning & Aptitude' and q.is_active
returning q.id, q.times_used;

-- ============================================================
-- VERIFY -- run after Part 3, before telling anyone it's done.
-- ============================================================
-- select t.title, t.total_questions, t.total_marks, t.is_published, t.is_free,
--        t.shuffle_questions, t.shuffle_options, t.duration_min,
--        (select title from public.test_series where id = t.series_id) as series_title
-- from public.tests t where t.id = '<v_test_id>';
