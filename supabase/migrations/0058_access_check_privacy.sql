-- 0058: access checks answer only for the caller.
--
-- is_tester, has_gs_access, has_mains_access, has_pyq_access and
-- can_access_test take a p_user argument and are callable over REST by anon
-- and every signed-in user. Anyone could pass another person's id (ids are
-- visible in some places) and learn whether that person is a tester or has
-- bought GS / Mains / PYQ / a given test.
--
-- access_subject(p_user) now decides whose access is being asked about:
--   * the caller's own id                      -> allowed
--   * the service role (edge functions such as submit-attempt pass the
--     student's id explicitly, because auth.uid() is NULL there) -> allowed
--   * an admin                                 -> allowed
--   * a direct database session with no JWT at all (migrations, SQL editor)
--                                              -> allowed
--   * anything else (anon or a student asking about someone else) -> NULL,
--     so the check simply answers false.
-- Signatures and defaults are unchanged, so every caller keeps working.

create or replace function public.access_subject(p_user uuid)
returns uuid
language sql
stable
set search_path = public
as $$
  select case
    when p_user is not distinct from auth.uid() then p_user
    when auth.role() = 'service_role' then p_user
    when auth.uid() is null and auth.role() is null then p_user
    when public.is_admin() then p_user
    else null
  end;
$$;

-- Only the definer functions below call it (they run as the owner).
revoke execute on function public.access_subject(uuid) from public, anon, authenticated;

create or replace function public.is_tester(p_user uuid default auth.uid())
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = public.access_subject(p_user) and is_tester
  );
$$;

create or replace function public.has_gs_access(p_user uuid default auth.uid())
returns boolean
language sql
stable security definer
set search_path = public
as $$
  with u as (select public.access_subject(p_user) as id)
  select public.is_admin()
      or public.is_tester((select id from u))
      or ((select id from u) is not null and coalesce((select value from public.mains_settings where key = 'gs_open'), false))
      or exists (
        select 1
        from public.enrollments e
        join public.plans p on p.code = e.plan_code
        where e.student_id = (select id from u)
          and e.status = 'active'
          and (e.expires_at is null or e.expires_at > now())
          and p.includes_gs
      );
$$;

create or replace function public.has_mains_access(p_user uuid default auth.uid())
returns boolean
language sql
stable security definer
set search_path = public
as $$
  with u as (select public.access_subject(p_user) as id)
  select public.is_admin()
      or public.is_tester((select id from u))
      or exists (
        select 1
        from public.enrollments e
        join public.plans p on p.code = e.plan_code
        where e.student_id = (select id from u)
          and e.status = 'active'
          and (e.expires_at is null or e.expires_at > now())
          and p.includes_mains
      );
$$;

create or replace function public.has_pyq_access(p_user uuid default auth.uid())
returns boolean
language sql
stable security definer
set search_path = public
as $$
  with u as (select public.access_subject(p_user) as id)
  select public.is_admin()
      or public.is_tester((select id from u))
      or exists (
        select 1
        from public.enrollments e
        join public.plans p on p.code = e.plan_code
        where e.student_id = (select id from u)
          and e.status = 'active'
          and (e.expires_at is null or e.expires_at > now())
          and p.includes_pyq
      );
$$;

create or replace function public.can_access_test(p_test uuid, p_user uuid default auth.uid())
returns boolean
language sql
stable security definer
set search_path = public
as $$
  with u as (select public.access_subject(p_user) as id)
  select
    public.is_admin()
    or public.is_tester((select id from u))
    or exists (select 1 from public.tests t where t.id = p_test and t.is_free and t.is_published)
    or exists (
      select 1
      from public.plan_tests pt
      join public.enrollments e
        on e.plan_code = pt.plan_code
       and e.student_id = (select id from u)
       and e.status = 'active'
       and (e.expires_at is null or e.expires_at > now())
      where pt.test_id = p_test
    );
$$;
