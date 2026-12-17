-- 0057: clear the Supabase advisor warnings that are safe to fix in place.
-- Nothing here changes who can see or write what.
--
-- 1. RLS policies that called auth.uid() bare were re-evaluated for every
--    row; wrapped in a sub-select it is computed once per query. Each
--    expression below is the live one (read from pg_policies on 2026-12-17)
--    with only that wrapping changed. ALTER POLICY keeps names, roles and
--    commands as they are.
-- 2. Eleven functions had no fixed search_path. They get the same
--    "search_path = public" the rest of the schema already uses.
-- 3. Two SECURITY DEFINER trigger functions were executable over the REST
--    API by anon and signed-in users. Triggers fire without that grant, and a
--    trigger function cannot be called directly anyway, so the grant goes.

-- ---------------------------------------------------------------- 1 ----
alter policy "own results" on public.attempt_results
  using (((user_id = (select auth.uid())) OR is_admin()));
alter policy attempts_select on public.attempts
  using (((student_id = (select auth.uid())) OR is_admin()));
alter policy bookmarks_own on public.bookmarks
  using ((student_id = (select auth.uid())))
  with check ((student_id = (select auth.uid())));
alter policy redemptions_own_read on public.coupon_redemptions
  using (((student_id = (select auth.uid())) OR is_admin()));
alter policy enrollments_select on public.enrollments
  using (((student_id = (select auth.uid())) OR is_admin()));
alter policy essay_answer_pyqs_read on public.essay_answer_pyqs
  using ((is_admin() OR (((select auth.uid()) IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM (topper_answers a
     JOIN topper_copies c ON ((c.id = a.copy_id)))
  WHERE ((a.id = essay_answer_pyqs.answer_id) AND c.is_published))))));
alter policy essay_marks_own on public.essay_marks
  using ((user_id = (select auth.uid())))
  with check ((user_id = (select auth.uid())));
alter policy essay_notes_own on public.essay_notes
  using ((user_id = (select auth.uid())))
  with check ((user_id = (select auth.uid())));
alter policy essay_reads_own_add on public.essay_reads
  with check (((user_id = (select auth.uid())) AND ((read_on >= (((now() AT TIME ZONE 'Asia/Kolkata'::text))::date - 1)) AND (read_on <= ((now() AT TIME ZONE 'Asia/Kolkata'::text))::date))));
alter policy essay_reads_own_read on public.essay_reads
  using ((user_id = (select auth.uid())));
alter policy feedback_insert on public.feedback
  with check ((student_id = (select auth.uid())));
alter policy feedback_own_read on public.feedback
  using (((student_id = (select auth.uid())) OR is_admin()));
alter policy mains_free_opens_own on public.mains_free_opens
  using (((user_id = (select auth.uid())) OR is_admin()));
alter policy materials_select on public.materials
  using ((is_admin() OR is_tester() OR (is_published AND is_free) OR (is_published AND ((select auth.uid()) IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM enrollments e
  WHERE ((e.student_id = (select auth.uid())) AND (e.status = 'active'::text) AND ((e.expires_at IS NULL) OR (e.expires_at > now())) AND ((e.batch_id IS NULL) OR (e.batch_id = materials.batch_id))))))));
alter policy notifications_select on public.notifications
  using (((user_id = (select auth.uid())) OR (user_id IS NULL) OR is_admin()));
alter policy notifications_update on public.notifications
  using ((user_id = (select auth.uid())))
  with check ((user_id = (select auth.uid())));
alter policy payments_select on public.payments
  using (((user_id = (select auth.uid())) OR is_admin()));
alter policy prelims_pyq_answers_own on public.prelims_pyq_answers
  using (((user_id = (select auth.uid())) OR is_admin()));
alter policy prelims_pyq_marks_own on public.prelims_pyq_marks
  using (((user_id = (select auth.uid())) OR is_admin()));
alter policy prelims_pyq_sessions_own on public.prelims_pyq_sessions
  using (((user_id = (select auth.uid())) OR is_admin()));
alter policy profiles_insert on public.profiles
  with check ((id = (select auth.uid())));
alter policy profiles_select on public.profiles
  using (((id = (select auth.uid())) OR is_admin()));
alter policy profiles_update on public.profiles
  using (((id = (select auth.uid())) OR is_admin()))
  with check (((id = (select auth.uid())) OR is_admin()));
alter policy referrals_read on public.referrals
  using (((referrer_id = (select auth.uid())) OR (referred_id = (select auth.uid())) OR is_admin()));
alter policy "own responses" on public.responses
  using (((EXISTS ( SELECT 1
   FROM test_attempts a
  WHERE ((a.id = responses.attempt_id) AND (a.user_id = (select auth.uid()))))) OR is_admin()));
alter policy student_responses_select on public.student_responses
  using (((student_id = (select auth.uid())) OR is_admin()));
alter policy activity_select on public.study_activity
  using (((student_id = (select auth.uid())) OR is_admin()));
alter policy "own attempts" on public.test_attempts
  using (((user_id = (select auth.uid())) OR is_admin()));
alter policy reminders_own on public.test_reminders
  using ((student_id = (select auth.uid())))
  with check ((student_id = (select auth.uid())));
alter policy topper_answers_read on public.topper_answers
  using ((is_admin() OR (((select auth.uid()) IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM topper_copies c
  WHERE ((c.id = topper_answers.copy_id) AND c.is_published))))));
alter policy topper_copies_read on public.topper_copies
  using (((((select auth.uid()) IS NOT NULL) AND is_published) OR is_admin()));
alter policy toppers_read on public.toppers
  using (((select auth.uid()) IS NOT NULL));
alter policy wallet_own_read on public.wallet_transactions
  using (((student_id = (select auth.uid())) OR is_admin()));

-- ---------------------------------------------------------------- 2 ----
alter function public.essay_key(text)              set search_path = public;
alter function public.essay_skeleton(jsonb)        set search_path = public;
alter function public.gs_skeleton(jsonb)           set search_path = public;
alter function public.gs_blur(text)                set search_path = public;
alter function public.gs_blur_list(jsonb)          set search_path = public;
alter function public.gs_blur_typed(jsonb)         set search_path = public;
alter function public.essay_marks_stamp()          set search_path = public;
alter function public.essay_study_touch()          set search_path = public;
alter function public.topper_answer_texts_touch()  set search_path = public;
alter function public.tests_exam_scope_guard()     set search_path = public;
alter function public.plan_tests_exam_scope_guard() set search_path = public;

-- ---------------------------------------------------------------- 3 ----
revoke execute on function public.recompute_test_totals() from public, anon, authenticated;
revoke execute on function public.topper_answer_texts_count() from public, anon, authenticated;
