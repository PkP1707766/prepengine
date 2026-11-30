-- 0053: pyq_catalog() without the disk spill.
-- The old body built `q as (select * ...)` and referenced it ~20 times, so
-- Postgres materialised every column (body/data jsonb included) and rescanned
-- it once per topic: ~576 ms warm and ~830 MB of temp reads, which tipped the
-- anon role's 3 s statement_timeout on cold runs (homepage counts showed "-").
-- Same JSON out (checked equal against the old function), ~50 ms, no temp I/O.
create or replace function public.pyq_catalog()
returns jsonb
language sql
stable security definer
set search_path to 'public'
as $function$
  with q as materialized (
    select id, subject, topic, exam, exam_label, year, free_rank, also_topics
    from public.prelims_pyqs where status = 'published'),
  subj as (
    select q.subject, count(*) total,
           count(*) filter (where q.exam = 'upsc') upsc,
           count(*) filter (where q.free_rank <= s.free_count) free
    from q join public.pyq_subjects s on s.code = q.subject
    group by q.subject),
  tk as (
    select k, count(*) c from (
      select id, subject || '/' || topic k from q where topic is not null
      union
      select id, unnest(also_topics) from q where also_topics is not null) z
    group by k)
  select jsonb_build_object(
    'plan', (select jsonb_build_object('code', code, 'price', price_paise / 100.0,
                      'mrp', coalesce(mrp_paise, price_paise) / 100.0, 'days', duration_days)
             from public.plans where code = 'pyq-practice' and is_active),
    'access', public.has_pyq_access(),
    'signedIn', auth.uid() is not null,
    'total', (select count(*) from q),
    'years', jsonb_build_array((select min(year) from q), (select max(year) from q)),
    'papers', (select count(distinct exam_label) from q),
    'exams', coalesce((select jsonb_agg(jsonb_build_object('code', e.code, 'label', e.label, 'count', x.c) order by e.sort_order)
                       from (select exam, count(*) c from q group by exam) x join public.exam_categories e on e.code = x.exam), '[]'::jsonb),
    'subjects', coalesce((
      select jsonb_agg(jsonb_build_object(
        'code', s.code, 'name', s.name, 'nameHi', s.name_hi, 'blurb', s.blurb, 'blurbHi', s.blurb_hi,
        'total', coalesce(sc.total, 0),
        'free', coalesce(sc.free, 0),
        'freeCount', s.free_count,
        'upsc', coalesce(sc.upsc, 0),
        'topics', coalesce((
          select jsonb_agg(jsonb_build_object('code', t.code, 'name', t.name, 'nameHi', t.name_hi,
                   'total', coalesce(tk.c, 0))
                 order by t.sort_order)
          from public.pyq_topics t left join tk on tk.k = s.code || '/' || t.code
          where t.subject_code = s.code), '[]'::jsonb))
        order by s.sort_order)
      from public.pyq_subjects s left join subj sc on sc.subject = s.code
      where s.is_active), '[]'::jsonb));
$function$;
