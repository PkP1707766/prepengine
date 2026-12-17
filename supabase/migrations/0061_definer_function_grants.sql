-- 0061: trim who may call SECURITY DEFINER functions over REST.
--
-- The advisor lists every SECURITY DEFINER function anon or signed-in users
-- can execute. Many of them never needed that grant:
--
-- 1. Internal helpers. The app never calls these; they run only inside other
--    SECURITY DEFINER functions (which execute as the owner) or not at all.
--    Revoked from anon and authenticated; service_role keeps them
--    (submit-attempt calls can_access_test with the service key).
-- 2. Signed-in-only RPCs. Revoked from anon.
-- 3. my_wallet and pyq_progress read only the caller's own rows, which RLS
--    already allows, so they become SECURITY INVOKER.
--
-- Left as they are on purpose:
--   * policy helpers (is_admin, is_tester, has_paper_access,
--     can_read_topper_copy, can_read_copy_folder, mains_free_claimed):
--     RLS policies run as the querying role, so that role must be able to
--     execute them;
--   * the public catalogue RPCs (pyq_catalog/meta/fetch, essay_catalog,
--     gs_catalog, mains_totals, essay_ltw_ready, essay_wiki_counts) and
--     the signed-in RPCs that must see more than RLS shows the caller
--     (answer keys, others' counts, free-claim bookkeeping).

-- 1. internal helpers
revoke execute on function public.copy_is_gs(uuid)                from public, anon, authenticated;
revoke execute on function public.has_gs_access(uuid)             from public, anon, authenticated;
revoke execute on function public.has_pyq_access(uuid)            from public, anon, authenticated;
revoke execute on function public.mains_section_access(text, uuid) from public, anon, authenticated;
revoke execute on function public.pyq_can_read(uuid)              from public, anon, authenticated;
revoke execute on function public.can_access_test(uuid, uuid)     from public, anon, authenticated;
revoke execute on function public.has_plan(text)                  from public, anon, authenticated;
revoke execute on function public.is_enrolled(uuid)               from public, anon, authenticated;
revoke execute on function public.gs_free_claimed(text, uuid)     from public, anon, authenticated;

grant execute on function public.copy_is_gs(uuid)                 to service_role;
grant execute on function public.has_gs_access(uuid)              to service_role;
grant execute on function public.has_pyq_access(uuid)             to service_role;
grant execute on function public.mains_section_access(text, uuid) to service_role;
grant execute on function public.pyq_can_read(uuid)               to service_role;
grant execute on function public.can_access_test(uuid, uuid)      to service_role;
grant execute on function public.has_plan(text)                   to service_role;
grant execute on function public.is_enrolled(uuid)                to service_role;
grant execute on function public.gs_free_claimed(text, uuid)      to service_role;

-- 2. signed-in only
revoke execute on function public.attempt_standing(uuid) from public, anon;
revoke execute on function public.essay_autolink()       from public, anon;
grant execute on function public.attempt_standing(uuid) to authenticated, service_role;
grant execute on function public.essay_autolink()       to authenticated, service_role;

-- 3. own rows only: run with the caller's permissions
alter function public.my_wallet()    security invoker;
alter function public.pyq_progress() security invoker;
