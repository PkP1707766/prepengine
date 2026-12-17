-- 0062: one permissive policy per table, role and action.
--
-- 38 tables had an "<name>_admin" policy FOR ALL USING/WITH CHECK is_admin()
-- next to their read (or insert/update) policy, so Postgres evaluated two
-- permissive policies on every query: the advisor's 226
-- multiple_permissive_policies warnings. Access stays exactly the same:
--
-- * SELECT: every read policy already admits admins (it says "OR is_admin()",
--   is "true", or needs only a signed-in user), except essay_snippet_fits and
--   essay_snippet_topics, which get "OR is_admin()" added below.
-- * feedback INSERT, subscribers INSERT, notifications UPDATE: the existing
--   policy gains "OR is_admin()".
-- * The FOR ALL admin policy is replaced by admin policies for only the
--   actions no other policy covers. They are TO authenticated: is_admin()
--   is false without a signed-in user, so anon never matched them anyway.

alter policy essay_snippet_fits_read on public.essay_snippet_fits
  using (((EXISTS ( SELECT 1 FROM essay_snippets s WHERE (s.id = essay_snippet_fits.snippet_id))) OR is_admin()));
alter policy essay_snippet_topics_read on public.essay_snippet_topics
  using (((EXISTS ( SELECT 1 FROM essay_snippets s WHERE (s.id = essay_snippet_topics.snippet_id))) OR is_admin()));
alter policy feedback_insert on public.feedback
  with check (((student_id = (select auth.uid())) OR is_admin()));
alter policy subscribers_insert on public.subscribers
  with check ((((email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$'::text) AND (length(email) <= 254)) OR is_admin()));
alter policy notifications_update on public.notifications
  using (((user_id = (select auth.uid())) OR is_admin()))
  with check (((user_id = (select auth.uid())) OR is_admin()));

drop policy app_config_admin on public.app_config;
create policy app_config_admin_insert on public.app_config for insert to authenticated with check (is_admin());
create policy app_config_admin_update on public.app_config for update to authenticated using (is_admin()) with check (is_admin());
create policy app_config_admin_delete on public.app_config for delete to authenticated using (is_admin());

drop policy attempts_admin_all on public.attempts;
create policy attempts_admin_insert on public.attempts for insert to authenticated with check (is_admin());
create policy attempts_admin_update on public.attempts for update to authenticated using (is_admin()) with check (is_admin());
create policy attempts_admin_delete on public.attempts for delete to authenticated using (is_admin());

drop policy batches_admin on public.batches;
create policy batches_admin_insert on public.batches for insert to authenticated with check (is_admin());
create policy batches_admin_update on public.batches for update to authenticated using (is_admin()) with check (is_admin());
create policy batches_admin_delete on public.batches for delete to authenticated using (is_admin());

drop policy redemptions_admin on public.coupon_redemptions;
create policy coupon_redemptions_admin_insert on public.coupon_redemptions for insert to authenticated with check (is_admin());
create policy coupon_redemptions_admin_update on public.coupon_redemptions for update to authenticated using (is_admin()) with check (is_admin());
create policy coupon_redemptions_admin_delete on public.coupon_redemptions for delete to authenticated using (is_admin());

drop policy courses_admin on public.courses;
create policy courses_admin_insert on public.courses for insert to authenticated with check (is_admin());
create policy courses_admin_update on public.courses for update to authenticated using (is_admin()) with check (is_admin());
create policy courses_admin_delete on public.courses for delete to authenticated using (is_admin());

drop policy ca_admin on public.current_affairs;
create policy current_affairs_admin_insert on public.current_affairs for insert to authenticated with check (is_admin());
create policy current_affairs_admin_update on public.current_affairs for update to authenticated using (is_admin()) with check (is_admin());
create policy current_affairs_admin_delete on public.current_affairs for delete to authenticated using (is_admin());

drop policy enrollments_admin on public.enrollments;
create policy enrollments_admin_insert on public.enrollments for insert to authenticated with check (is_admin());
create policy enrollments_admin_update on public.enrollments for update to authenticated using (is_admin()) with check (is_admin());
create policy enrollments_admin_delete on public.enrollments for delete to authenticated using (is_admin());

drop policy essay_answer_pyqs_admin on public.essay_answer_pyqs;
create policy essay_answer_pyqs_admin_insert on public.essay_answer_pyqs for insert to authenticated with check (is_admin());
create policy essay_answer_pyqs_admin_update on public.essay_answer_pyqs for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_answer_pyqs_admin_delete on public.essay_answer_pyqs for delete to authenticated using (is_admin());

drop policy essay_ltw_admin on public.essay_ltw;
create policy essay_ltw_admin_insert on public.essay_ltw for insert to authenticated with check (is_admin());
create policy essay_ltw_admin_update on public.essay_ltw for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_ltw_admin_delete on public.essay_ltw for delete to authenticated using (is_admin());

drop policy essay_pyq_themes_admin on public.essay_pyq_themes;
create policy essay_pyq_themes_admin_insert on public.essay_pyq_themes for insert to authenticated with check (is_admin());
create policy essay_pyq_themes_admin_update on public.essay_pyq_themes for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_pyq_themes_admin_delete on public.essay_pyq_themes for delete to authenticated using (is_admin());

drop policy essay_pyqs_admin on public.essay_pyqs;
create policy essay_pyqs_admin_insert on public.essay_pyqs for insert to authenticated with check (is_admin());
create policy essay_pyqs_admin_update on public.essay_pyqs for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_pyqs_admin_delete on public.essay_pyqs for delete to authenticated using (is_admin());

drop policy essay_snippet_fits_admin on public.essay_snippet_fits;
create policy essay_snippet_fits_admin_insert on public.essay_snippet_fits for insert to authenticated with check (is_admin());
create policy essay_snippet_fits_admin_update on public.essay_snippet_fits for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_snippet_fits_admin_delete on public.essay_snippet_fits for delete to authenticated using (is_admin());

drop policy essay_snippet_topics_admin on public.essay_snippet_topics;
create policy essay_snippet_topics_admin_insert on public.essay_snippet_topics for insert to authenticated with check (is_admin());
create policy essay_snippet_topics_admin_update on public.essay_snippet_topics for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_snippet_topics_admin_delete on public.essay_snippet_topics for delete to authenticated using (is_admin());

drop policy essay_snippets_admin on public.essay_snippets;
create policy essay_snippets_admin_insert on public.essay_snippets for insert to authenticated with check (is_admin());
create policy essay_snippets_admin_update on public.essay_snippets for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_snippets_admin_delete on public.essay_snippets for delete to authenticated using (is_admin());

drop policy essay_themes_admin on public.essay_themes;
create policy essay_themes_admin_insert on public.essay_themes for insert to authenticated with check (is_admin());
create policy essay_themes_admin_update on public.essay_themes for update to authenticated using (is_admin()) with check (is_admin());
create policy essay_themes_admin_delete on public.essay_themes for delete to authenticated using (is_admin());

drop policy exam_cat_admin on public.exam_categories;
create policy exam_categories_admin_insert on public.exam_categories for insert to authenticated with check (is_admin());
create policy exam_categories_admin_update on public.exam_categories for update to authenticated using (is_admin()) with check (is_admin());
create policy exam_categories_admin_delete on public.exam_categories for delete to authenticated using (is_admin());

drop policy faq_admin on public.faqs;
create policy faqs_admin_insert on public.faqs for insert to authenticated with check (is_admin());
create policy faqs_admin_update on public.faqs for update to authenticated using (is_admin()) with check (is_admin());
create policy faqs_admin_delete on public.faqs for delete to authenticated using (is_admin());

drop policy feedback_admin on public.feedback;
create policy feedback_admin_update on public.feedback for update to authenticated using (is_admin()) with check (is_admin());
create policy feedback_admin_delete on public.feedback for delete to authenticated using (is_admin());

drop policy mains_settings_admin on public.mains_settings;
create policy mains_settings_admin_insert on public.mains_settings for insert to authenticated with check (is_admin());
create policy mains_settings_admin_update on public.mains_settings for update to authenticated using (is_admin()) with check (is_admin());
create policy mains_settings_admin_delete on public.mains_settings for delete to authenticated using (is_admin());

drop policy materials_admin on public.materials;
create policy materials_admin_insert on public.materials for insert to authenticated with check (is_admin());
create policy materials_admin_update on public.materials for update to authenticated using (is_admin()) with check (is_admin());
create policy materials_admin_delete on public.materials for delete to authenticated using (is_admin());

drop policy ncert_admin on public.ncert_books;
create policy ncert_books_admin_insert on public.ncert_books for insert to authenticated with check (is_admin());
create policy ncert_books_admin_update on public.ncert_books for update to authenticated using (is_admin()) with check (is_admin());
create policy ncert_books_admin_delete on public.ncert_books for delete to authenticated using (is_admin());

drop policy notifications_admin on public.notifications;
create policy notifications_admin_insert on public.notifications for insert to authenticated with check (is_admin());
create policy notifications_admin_delete on public.notifications for delete to authenticated using (is_admin());

drop policy payments_admin on public.payments;
create policy payments_admin_insert on public.payments for insert to authenticated with check (is_admin());
create policy payments_admin_update on public.payments for update to authenticated using (is_admin()) with check (is_admin());
create policy payments_admin_delete on public.payments for delete to authenticated using (is_admin());

drop policy plan_tests_admin on public.plan_tests;
create policy plan_tests_admin_insert on public.plan_tests for insert to authenticated with check (is_admin());
create policy plan_tests_admin_update on public.plan_tests for update to authenticated using (is_admin()) with check (is_admin());
create policy plan_tests_admin_delete on public.plan_tests for delete to authenticated using (is_admin());

drop policy plans_admin on public.plans;
create policy plans_admin_insert on public.plans for insert to authenticated with check (is_admin());
create policy plans_admin_update on public.plans for update to authenticated using (is_admin()) with check (is_admin());
create policy plans_admin_delete on public.plans for delete to authenticated using (is_admin());

drop policy pyq_admin on public.pyq_papers;
create policy pyq_papers_admin_insert on public.pyq_papers for insert to authenticated with check (is_admin());
create policy pyq_papers_admin_update on public.pyq_papers for update to authenticated using (is_admin()) with check (is_admin());
create policy pyq_papers_admin_delete on public.pyq_papers for delete to authenticated using (is_admin());

drop policy pyq_subjects_admin on public.pyq_subjects;
create policy pyq_subjects_admin_insert on public.pyq_subjects for insert to authenticated with check (is_admin());
create policy pyq_subjects_admin_update on public.pyq_subjects for update to authenticated using (is_admin()) with check (is_admin());
create policy pyq_subjects_admin_delete on public.pyq_subjects for delete to authenticated using (is_admin());

drop policy pyq_topics_admin on public.pyq_topics;
create policy pyq_topics_admin_insert on public.pyq_topics for insert to authenticated with check (is_admin());
create policy pyq_topics_admin_update on public.pyq_topics for update to authenticated using (is_admin()) with check (is_admin());
create policy pyq_topics_admin_delete on public.pyq_topics for delete to authenticated using (is_admin());

drop policy referrals_admin on public.referrals;
create policy referrals_admin_insert on public.referrals for insert to authenticated with check (is_admin());
create policy referrals_admin_update on public.referrals for update to authenticated using (is_admin()) with check (is_admin());
create policy referrals_admin_delete on public.referrals for delete to authenticated using (is_admin());

drop policy subscribers_admin on public.subscribers;
create policy subscribers_admin_select on public.subscribers for select to authenticated using (is_admin());
create policy subscribers_admin_update on public.subscribers for update to authenticated using (is_admin()) with check (is_admin());
create policy subscribers_admin_delete on public.subscribers for delete to authenticated using (is_admin());

drop policy syllabus_admin on public.syllabus_topics;
create policy syllabus_topics_admin_insert on public.syllabus_topics for insert to authenticated with check (is_admin());
create policy syllabus_topics_admin_update on public.syllabus_topics for update to authenticated using (is_admin()) with check (is_admin());
create policy syllabus_topics_admin_delete on public.syllabus_topics for delete to authenticated using (is_admin());

drop policy series_admin on public.test_series;
create policy test_series_admin_insert on public.test_series for insert to authenticated with check (is_admin());
create policy test_series_admin_update on public.test_series for update to authenticated using (is_admin()) with check (is_admin());
create policy test_series_admin_delete on public.test_series for delete to authenticated using (is_admin());

drop policy tests_admin on public.tests;
create policy tests_admin_insert on public.tests for insert to authenticated with check (is_admin());
create policy tests_admin_update on public.tests for update to authenticated using (is_admin()) with check (is_admin());
create policy tests_admin_delete on public.tests for delete to authenticated using (is_admin());

drop policy topper_answer_texts_admin on public.topper_answer_texts;
create policy topper_answer_texts_admin_insert on public.topper_answer_texts for insert to authenticated with check (is_admin());
create policy topper_answer_texts_admin_update on public.topper_answer_texts for update to authenticated using (is_admin()) with check (is_admin());
create policy topper_answer_texts_admin_delete on public.topper_answer_texts for delete to authenticated using (is_admin());

drop policy topper_answers_admin on public.topper_answers;
create policy topper_answers_admin_insert on public.topper_answers for insert to authenticated with check (is_admin());
create policy topper_answers_admin_update on public.topper_answers for update to authenticated using (is_admin()) with check (is_admin());
create policy topper_answers_admin_delete on public.topper_answers for delete to authenticated using (is_admin());

drop policy topper_copies_admin on public.topper_copies;
create policy topper_copies_admin_insert on public.topper_copies for insert to authenticated with check (is_admin());
create policy topper_copies_admin_update on public.topper_copies for update to authenticated using (is_admin()) with check (is_admin());
create policy topper_copies_admin_delete on public.topper_copies for delete to authenticated using (is_admin());

drop policy toppers_admin on public.toppers;
create policy toppers_admin_insert on public.toppers for insert to authenticated with check (is_admin());
create policy toppers_admin_update on public.toppers for update to authenticated using (is_admin()) with check (is_admin());
create policy toppers_admin_delete on public.toppers for delete to authenticated using (is_admin());

drop policy wallet_admin on public.wallet_transactions;
create policy wallet_transactions_admin_insert on public.wallet_transactions for insert to authenticated with check (is_admin());
create policy wallet_transactions_admin_update on public.wallet_transactions for update to authenticated using (is_admin()) with check (is_admin());
create policy wallet_transactions_admin_delete on public.wallet_transactions for delete to authenticated using (is_admin());
