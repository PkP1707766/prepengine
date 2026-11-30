-- BPSC Environment, Ecology and Ecosystem Full Syllabus test-build, adapted
-- from build_science_technology_full_syllabus_test.sql.
--
-- IMPORTANT DIFFERENCE FROM THE S&T BUILD: subject 'Environment & Ecology'
-- already had 1 PRE-EXISTING published legacy row before this batch
-- ("In which year was 'Project Tiger' launched in India?", concept_group_id
-- = NULL) -- verified via the Step 3 dedup pre-flight check. The selection
-- query therefore filters on concept_group_id LIKE 'env-%' (in addition to
-- subject + is_active) to pick up exactly these 150 new rows and exclude
-- that legacy row. Total rows for the subject after this insert: 151
-- (150 new + 1 legacy, confirmed via live query).
--
-- Scope note: this test covers everything Science & Tech deliberately
-- excluded -- ecosystems, biodiversity, conservation, protected areas
-- (NATIONAL scope; Bihar's own protected areas are covered separately in
-- Bihar Special's Geography topic), environmental pollution, climate change
-- basics, environmental policy/law, and ecological concepts. High
-- currency-risk items (species IUCN status, protected-area counts, ongoing
-- COP negotiation outcomes) were deliberately excluded or reframed around
-- durable facts, per the Step 2 currency-risk discipline; every dated
-- reference names a specific historical year and named entity.
--
-- Semantic-dedup vs the existing ~1358 rows (History, Geography, Polity,
-- Economy, Bihar-Specific, Reasoning & Aptitude, Science & Technology, and
-- the 1 legacy Environment & Ecology row) found and fixed 2 real overlaps
-- before this build: env-cvp-002 originally duplicated the legacy row's
-- "Project Tiger launch year" fact (replaced with a Wildlife Institute of
-- India question); env-clm-005 originally duplicated an existing Science &
-- Technology/Chemistry row testing "CO2 is the main greenhouse gas from
-- fossil fuels" (replaced with a black-carbon/soot question). Bihar
-- Special's Geography protected-area rows (Valmiki NP, Kanwar Jheel,
-- Vikramshila Dolphin Sanctuary, Bhimbandh, Nagi/Nakti, etc.) were confirmed
-- all Bihar-specific with no overlap against this test's national-scope
-- content. A few topically-adjacent-but-fact-distinct rows were noted and
-- kept (Geography's "ozone layer location" vs this test's "ozone absorbs
-- UV-B" fact; Geography's "Sundarbans river-delta" fact vs this test's
-- "Sundarbans multi-designation" fact) since each tests a different specific
-- answer.
--
-- Same three-separate-statements rule applies (a data-modifying CTE can't
-- see another data-modifying CTE's writes in the same statement) -- do not
-- chain Parts 1/2/3 together.

-- ============================================================
-- PART 0 -- pre-flight check. Confirmed 150 new rows (151 total including
-- the 1 legacy row) before Part 1, with all 11 non-zero target_cells
-- matching exactly.
-- ============================================================
-- select count(*) from public.questions where subject='Environment & Ecology' and concept_group_id like 'env-%';
-- >>> Confirmed 150 on 2026-09-13.

-- ============================================================
-- PART 1 -- build the test row.
-- ============================================================
with params as (
  select
    'Environment & Ecology'::text                         as v_subject,
    'BPSC Environment, Ecology and Ecosystem Full Syllabus'::text as v_title,
    '5c58d0f4-045f-4f51-af36-fbaf21fc40e1'::uuid          as v_series_id,
    120::int                                               as v_duration_min
),
ordered as (
  select q.id, q.marks_correct
  from public.questions q, params p
  where q.subject = p.v_subject and q.is_active and q.concept_group_id like 'env-%'
  order by
    -- Reviewability ordering only; shuffle_questions=true means students
    -- never see this stored order.
    case q.topic
      when 'Biodiversity'             then 1
      when 'Climate & Pollution'      then 2
      when 'Conservation & Policy'    then 3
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
  'Full-syllabus mock covering Environment, Ecology and Ecosystem -- everything the Science & Tech sectional deliberately excluded. Biodiversity (ecological concepts: food chains, biogeochemical cycles, ecological pyramids and succession; national-scope protected areas -- national parks, wildlife sanctuaries, biosphere reserves, Ramsar sites; species conservation framed around durable refuge/designation facts rather than perishable IUCN status labels), Climate & Pollution (pollution types/causes/effects, greenhouse effect and ozone-layer mechanisms, climate change basics, major international climate milestones), and Conservation & Policy (national environmental Acts, institutions, international conventions/protocols, government schemes and missions). High currency-risk items (species status labels, protected-area counts, ongoing COP negotiation outcomes) were deliberately excluded or reframed around durable, dated historical facts, verified via web search before drafting. Full quality bar: multi-fact synthesis, plausible near-miss distractors on commonly-confused institutions/treaties/terms, and semantic-dedup checked against the existing question bank including Bihar Special''s Geography protected-area content.',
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
where subject = 'Environment & Ecology' and is_active and concept_group_id like 'env-%'
returning question_id;

-- ============================================================
-- PART 3 -- bump times_used / last_used_* (run AFTER Part 2 has committed --
-- its subquery counts rows in question_usages, which must already be visible).
-- ============================================================
update public.questions q
set times_used = (select count(*) from public.question_usages qu where qu.question_id = q.id),
    last_used_test_id = '<v_test_id>'::uuid,
    last_used_date = now()
where q.subject = 'Environment & Ecology' and q.is_active and q.concept_group_id like 'env-%'
returning q.id, q.times_used;

-- ============================================================
-- VERIFY -- run after Part 3, before telling anyone it's done.
-- ============================================================
-- select t.title, t.total_questions, t.total_marks, t.is_published, t.is_free,
--        t.shuffle_questions, t.shuffle_options, t.duration_min,
--        (select title from public.test_series where id = t.series_id) as series_title
-- from public.tests t where t.id = '<v_test_id>';
