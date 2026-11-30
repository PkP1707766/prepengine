-- BPSC Polity Full Syllabus test-build, adapted from build_full_syllabus_test.sql.
-- Polity is a brand-new subject (only 1 pre-existing INACTIVE dev-fixture row
-- besides these 150), so selecting by subject='Polity' + is_active=true alone
-- correctly picks up exactly these 150 rows -- no tag filter needed, unlike
-- Bihar-Specific which already had 300 live rows before Paper III's insert.
--
-- Same three-separate-statements rule applies (a data-modifying CTE can't see
-- another data-modifying CTE's writes in the same statement) -- do not chain
-- Parts 1/2/3 together.

-- ============================================================
-- PART 0 -- pre-flight check. Confirmed 150 active Polity rows before Part 1.
-- ============================================================
-- select count(*) from public.questions where subject='Polity' and is_active;
-- >>> Confirmed 150 on 2026-09-05.

-- ============================================================
-- PART 1 -- build the test row.
-- ============================================================
with params as (
  select
    'Polity'::text                                 as v_subject,
    'BPSC Polity Full Syllabus'::text               as v_title,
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
      when 'Parliament & State Legislature' then 1
      when 'Panchayati Raj & Local Self-Government' then 2
      when 'Union & State Executive' then 3
      when 'Judiciary' then 4
      when 'Fundamental Rights, DPSP & Duties' then 5
      when 'Constitutional Framework & History' then 6
      when 'Constitutional & Statutory Bodies' then 7
      when 'Schedules & Special Provisions' then 8
      when 'Centre-State Relations & Emergency Provisions' then 9
      when 'Constitutional Amendments' then 10
      when 'Political Parties & Elections' then 11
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
  'Full-syllabus sectional mock covering general Indian Polity & Constitution -- Union/State structure, Fundamental Rights/DPSP, Parliament, Executive, Judiciary, Constitutional/statutory bodies, Amendments, and more. Distinct from Bihar Special''s state-specific Polity & Governance content.',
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
where subject = 'Polity' and is_active
returning question_id;

-- ============================================================
-- PART 3 -- bump times_used / last_used_* (run AFTER Part 2 has committed --
-- its subquery counts rows in question_usages, which must already be visible).
-- ============================================================
update public.questions q
set times_used = (select count(*) from public.question_usages qu where qu.question_id = q.id),
    last_used_test_id = '<v_test_id>'::uuid,
    last_used_date = now()
where q.subject = 'Polity' and q.is_active
returning q.id, q.times_used;

-- ============================================================
-- VERIFY -- run after Part 3, before telling anyone it's done.
-- ============================================================
-- select t.title, t.total_questions, t.total_marks, t.is_published, t.is_free,
--        t.shuffle_questions, t.shuffle_options, t.duration_min,
--        (select title from public.test_series where id = t.series_id) as series_title
-- from public.tests t where t.id = '<v_test_id>';
