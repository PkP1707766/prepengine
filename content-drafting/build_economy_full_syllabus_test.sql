-- BPSC Indian Economy Full Syllabus test-build, adapted from
-- build_geography_full_syllabus_test.sql / build_polity_full_syllabus_test.sql /
-- build_aptitude_full_syllabus_test.sql.
--
-- Economy had exactly 1 pre-existing INACTIVE dev-fixture row (type='multiple')
-- for subject='Economy' before this build, so selecting by subject='Economy' +
-- is_active=true alone correctly picks up exactly these 150 rows -- no tag
-- filter needed (the economy-batch-01..06 tags exist only for per-file
-- audit/filtering in the Question Bank).
--
-- Scope note: this test covers NATIONAL/GENERAL Indian Economy only (macro,
-- fiscal/monetary policy, banking, national income, planning history,
-- poverty/employment, agriculture/industry/services nationally, trade,
-- national schemes, budget). Bihar-specific Economy content (Bihar's own
-- budget, industrial policy, poverty data, etc.) is deliberately excluded --
-- it already lives in the Bihar Special series. A rigorous two-round semantic
-- duplicate check against Bihar-Specific/History/Polity/Geography (900 rows)
-- found and fixed 6 genuine cross-subject duplicates before this build; see
-- the Step 3/Step 4 chat report for details.
--
-- Same three-separate-statements rule applies (a data-modifying CTE can't see
-- another data-modifying CTE's writes in the same statement) -- do not chain
-- Parts 1/2/3 together.

-- ============================================================
-- PART 0 -- pre-flight check. Confirmed 0 active Economy rows before insert,
-- and 150 active rows after the bulk-insert, before Part 1.
-- ============================================================
-- select count(*) from public.questions where subject='Economy' and is_active;
-- >>> Confirmed 150 on 2026-09-13.

-- ============================================================
-- PART 1 -- build the test row.
-- ============================================================
with params as (
  select
    'Economy'::text                          as v_subject,
    'BPSC Indian Economy Full Syllabus'::text as v_title,
    '5c58d0f4-045f-4f51-af36-fbaf21fc40e1'::uuid as v_series_id,
    120::int                                  as v_duration_min
),
ordered as (
  select q.id, q.marks_correct
  from public.questions q, params p
  where q.subject = p.v_subject and q.is_active
  order by
    -- reviewability ordering only; shuffle_questions=true means students
    -- never see this stored order.
    case q.topic
      when 'External Sector & Trade' then 1
      when 'Banking & Financial System' then 2
      when 'Monetary Policy & RBI' then 3
      when 'Poverty, Employment & Inequality' then 4
      when 'National Income & Growth' then 5
      when 'Industry & Infrastructure' then 6
      when 'Government Schemes (National)' then 7
      when 'Agriculture Economy' then 8
      when 'Fiscal Policy & Public Finance' then 9
      when 'Five-Year Plans & Planning History' then 10
      when 'Budget & Taxation' then 11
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
  'Full-syllabus mock covering national/general Indian Economy -- external sector & trade, banking & financial system, monetary policy & RBI, poverty/employment/inequality, national income & growth, industry & infrastructure, national government schemes, agriculture economy, fiscal policy & public finance, Five-Year Plans & planning history, and budget & taxation. Deliberately excludes Bihar-specific economy content (covered separately in the Bihar Special series). Full quality bar: multi-fact synthesis, plausible near-miss distractors, and durable (non-currency-risk) facts verified against current sources.',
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
-- Actual run: id = 4596e4da-2235-45a0-880c-a06ae7345a81, 150 questions, 150 marks.

-- ============================================================
-- PART 2 -- record the usage ledger (run AFTER Part 1 has committed).
-- ============================================================
insert into public.question_usages (question_id, test_id, blueprint_id, theme_group_id, concept_group_id)
select id, '<v_test_id>'::uuid, null, null, concept_group_id
from public.questions
where subject = 'Economy' and is_active
returning question_id;

-- ============================================================
-- PART 3 -- bump times_used / last_used_* (run AFTER Part 2 has committed --
-- its subquery counts rows in question_usages, which must already be visible).
-- ============================================================
update public.questions q
set times_used = (select count(*) from public.question_usages qu where qu.question_id = q.id),
    last_used_test_id = '<v_test_id>'::uuid,
    last_used_date = now()
where q.subject = 'Economy' and q.is_active
returning q.id, q.times_used;

-- ============================================================
-- VERIFY -- run after Part 3, before telling anyone it's done.
-- ============================================================
-- select t.title, t.total_questions, t.total_marks, t.is_published, t.is_free,
--        t.shuffle_questions, t.shuffle_options, t.duration_min,
--        (select title from public.test_series where id = t.series_id) as series_title
-- from public.tests t where t.id = '<v_test_id>';
