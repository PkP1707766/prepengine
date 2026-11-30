-- BPSC Science & Technology Full Syllabus test-build, adapted from
-- build_economy_full_syllabus_test.sql / build_polity_full_syllabus_test.sql /
-- build_geography_full_syllabus_test.sql / build_aptitude_full_syllabus_test.sql.
--
-- Science & Technology had ZERO pre-existing rows in public.questions (subject
-- 'Science & Technology', any is_active) before this build -- verified via the
-- Step 1 pre-flight check on 2026-09-13. So selecting by subject='Science &
-- Technology' + is_active=true alone correctly picks up exactly these 150
-- rows -- no tag filter is needed (the st-batch-01..04 tags exist only for
-- per-file audit/filtering in the Question Bank).
--
-- Scope note: this test covers NATIONAL/GENERAL Science & Technology only --
-- NCERT Class 6-12 Physics, Chemistry, Biology (~89% of items), plus a small
-- Tech & Innovation bucket for space (ISRO durable missions), defence (DRDO
-- inducted systems), IT/computing fundamentals, materials science and settled
-- 20th-century Nobel-Prize science. Ecology / biodiversity / conservation /
-- climate-policy content is DELIBERATELY EXCLUDED -- that is the Environment &
-- Ecology subject, a separate sectional test later in this same 25-test
-- blueprint. Currency-risk items (recent launches, current heads of ISRO/DRDO,
-- newest AI products) were also excluded; every dated reference names a
-- specific historical year and named entity so wording stays accurate.
--
-- Semantic-dedup vs the existing 1200 rows (History, Geography, Polity,
-- Economy, Bihar-Specific, Reasoning & Aptitude) came back clean -- only one
-- pattern hit (Bihar-Specific/History's Mehrauli Iron Pillar question) and
-- that was a false positive (Gupta-ruler identification, not a rust-process
-- chemistry duplicate).
--
-- Same three-separate-statements rule applies (a data-modifying CTE can't see
-- another data-modifying CTE's writes in the same statement) -- do not chain
-- Parts 1/2/3 together.

-- ============================================================
-- PART 0 -- pre-flight check. Confirmed 0 pre-existing S&T rows before insert,
-- and 150 active rows after the bulk-insert, before Part 1.
-- ============================================================
-- select count(*) from public.questions where subject='Science & Technology' and is_active;
-- >>> Confirmed 150 on 2026-09-13, with all 17 target_cells matching exactly.

-- ============================================================
-- PART 1 -- build the test row.
-- ============================================================
with params as (
  select
    'Science & Technology'::text                          as v_subject,
    'BPSC Science & Tech Full Syllabus'::text             as v_title,
    '5c58d0f4-045f-4f51-af36-fbaf21fc40e1'::uuid          as v_series_id,
    120::int                                               as v_duration_min
),
ordered as (
  select q.id, q.marks_correct
  from public.questions q, params p
  where q.subject = p.v_subject and q.is_active
  order by
    -- Reviewability ordering only; shuffle_questions=true means students
    -- never see this stored order.
    case q.topic
      when 'Biology'           then 1
      when 'Physics'           then 2
      when 'Chemistry'         then 3
      when 'Tech & Innovation' then 4
      else 99
    end,
    case q.difficulty when 'easy' then 1 when 'medium' then 2 when 'hard' then 3 else 9 end,
    case q.type when 'mcq' then 1 when 'statement_based' then 2 when 'match_the_following' then 3 else 9 end,
    q.created_at, q.id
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
  'Full-syllabus mock covering national/general Science & Technology -- NCERT-aligned Biology (life processes, cell biology, human physiology, genetics, microbes & disease, medical basics), Physics (mechanics, heat, sound, light, electricity, magnetism, settled 20th-century modern physics), Chemistry (matter & states, atoms & bonding, periodic table, hydrocarbons, everyday chemistry, industrial processes), and a durable Tech & Innovation bucket (ISRO milestone missions, inducted DRDO defence platforms, IT/computing fundamentals, materials science, Nobel-Prize discoveries). Deliberately excludes ecology/biodiversity/environment content (covered separately in the Environment & Ecology sectional). Full quality bar: multi-fact synthesis, plausible near-miss distractors on commonly-confused scientific terms/units/mechanisms, and durable (non-currency-risk) facts verified before drafting.',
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
where subject = 'Science & Technology' and is_active
returning question_id;

-- ============================================================
-- PART 3 -- bump times_used / last_used_* (run AFTER Part 2 has committed --
-- its subquery counts rows in question_usages, which must already be visible).
-- ============================================================
update public.questions q
set times_used = (select count(*) from public.question_usages qu where qu.question_id = q.id),
    last_used_test_id = '<v_test_id>'::uuid,
    last_used_date = now()
where q.subject = 'Science & Technology' and q.is_active
returning q.id, q.times_used;

-- ============================================================
-- VERIFY -- run after Part 3, before telling anyone it's done.
-- ============================================================
-- select t.title, t.total_questions, t.total_marks, t.is_published, t.is_free,
--        t.shuffle_questions, t.shuffle_options, t.duration_min,
--        (select title from public.test_series where id = t.series_id) as series_title
-- from public.tests t where t.id = '<v_test_id>';
