-- ==============================================================================
-- ADVISOR SECURITY & PERFORMANCE HARDENING MIGRATION
-- 1. Pin search_path on trigger functions (handle_new_user, touch_updated_at)
-- 2. Revoke public/anon/authenticated EXECUTE on trigger-only SECURITY DEFINER fns
-- 3. Add covering indexes for all 19 unindexed foreign keys
-- 4. Optimize 17 RLS policies with (SELECT auth.uid()) initplan caching
-- ==============================================================================

-- 1. Pin function search_path
ALTER FUNCTION public.handle_new_user() SET search_path = public;
ALTER FUNCTION public.touch_updated_at() SET search_path = public;

-- 2. Restrict trigger-only SECURITY DEFINER functions from RPC invocation
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fanout_announcement() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_columns() FROM PUBLIC, anon, authenticated;

-- 3. Covering indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_announcements_course_id ON public.announcements(course_id);
CREATE INDEX IF NOT EXISTS idx_announcements_created_by ON public.announcements(created_by);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_author_id ON public.blog_posts(author_id);
CREATE INDEX IF NOT EXISTS idx_certificates_course_id ON public.certificates(course_id);
CREATE INDEX IF NOT EXISTS idx_course_applications_course_id ON public.course_applications(course_id);
CREATE INDEX IF NOT EXISTS idx_course_applications_reviewed_by ON public.course_applications(reviewed_by);
CREATE INDEX IF NOT EXISTS idx_courses_teacher_id ON public.courses(teacher_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_assigned_by ON public.enrollments(assigned_by);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_course_id ON public.lesson_progress(course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson_id ON public.lesson_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_resources_lesson_id ON public.lesson_resources(lesson_id);
CREATE INDEX IF NOT EXISTS idx_notifications_announcement_id ON public.notifications(announcement_id);
CREATE INDEX IF NOT EXISTS idx_placement_attempts_user_id ON public.placement_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_answers_question_id ON public.quiz_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_quiz_answers_selected_option_id ON public.quiz_answers(selected_option_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id ON public.quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_testimonials_course_id ON public.testimonials(course_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_assigned_by ON public.user_roles(assigned_by);

-- 4. Wrap auth.uid() in (SELECT auth.uid()) for RLS initplan optimization
ALTER POLICY ann_select ON public.announcements
  USING (is_admin_or_teacher() OR (is_published AND ((SELECT auth.uid()) IS NOT NULL)));

ALTER POLICY audit_insert ON public.audit_logs
  WITH CHECK (user_id = (SELECT auth.uid()));

ALTER POLICY cert_select ON public.certificates
  USING (((SELECT auth.uid()) = student_id) OR is_admin_or_teacher());

ALTER POLICY "Students see own enrollments" ON public.enrollments
  USING (((SELECT auth.uid()) = student_id) OR is_admin_or_teacher());

ALTER POLICY progress_insert ON public.lesson_progress
  WITH CHECK (((SELECT auth.uid()) = student_id) AND is_enrolled_in_course(course_id));

ALTER POLICY progress_select ON public.lesson_progress
  USING (((SELECT auth.uid()) = student_id) OR is_admin_or_teacher());

ALTER POLICY progress_update ON public.lesson_progress
  USING ((SELECT auth.uid()) = student_id)
  WITH CHECK (((SELECT auth.uid()) = student_id) AND is_enrolled_in_course(course_id));

ALTER POLICY notif_delete_own ON public.notifications
  USING ((SELECT auth.uid()) = user_id);

ALTER POLICY notif_select ON public.notifications
  USING (((SELECT auth.uid()) = user_id) OR is_admin_or_teacher());

ALTER POLICY notif_update_own ON public.notifications
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER POLICY placement_insert ON public.placement_attempts
  WITH CHECK ((user_id IS NULL) OR (user_id = (SELECT auth.uid())));

ALTER POLICY placement_select ON public.placement_attempts
  USING ((user_id = (SELECT auth.uid())) OR is_admin_or_teacher());

ALTER POLICY profiles_select ON public.profiles
  USING (((SELECT auth.uid()) = id) OR is_admin_or_teacher());

ALTER POLICY profiles_update_own ON public.profiles
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

ALTER POLICY answers_select ON public.quiz_answers
  USING ((EXISTS (
    SELECT 1 FROM public.quiz_attempts a
    WHERE a.id = quiz_answers.attempt_id
      AND a.student_id = (SELECT auth.uid())
      AND a.status = 'submitted'
  )) OR is_admin_or_teacher());

ALTER POLICY attempts_select ON public.quiz_attempts
  USING (((SELECT auth.uid()) = student_id) OR is_admin_or_teacher());

ALTER POLICY roles_select ON public.user_roles
  USING (((SELECT auth.uid()) = user_id) OR is_admin_or_teacher());
