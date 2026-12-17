-- 0060: catalog_v runs with the reader's permissions.
--
-- The view was created without security_invoker, so it ran as its owner
-- (postgres) and bypassed RLS on plans, exam_categories, plan_tests and
-- tests -- the advisor's one ERROR (security_definer_view). Everything it
-- shows is already readable by anon and students under RLS (active plans,
-- published test counts), so switching it to security_invoker changes
-- nothing visible and stops it being a way around RLS if a column or
-- join is added later.
--
-- Rolled-back dry run: anon and a signed-in student both got the same 7
-- rows, same md5, before and after.

alter view public.catalog_v set (security_invoker = true);
