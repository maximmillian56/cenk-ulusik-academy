-- ==============================================================================
-- PRODUCTION LAUNCH HARDENING & PERFORMANCE MIGRATION
-- 1. Rate-limit auto-pruning index & cleanup inside increment_rate_limit()
-- 2. Composite production indexes for hottest catalog/student/admin queries
-- 3. Scope admin-only RLS policies to TO authenticated (removes anon policy overlap)
-- 4. Tighten storage.objects staff policies to TO authenticated & known buckets
-- 5. Refresh planner statistics via ANALYZE
-- ==============================================================================

-- 1. Rate-limit window index & auto-pruning of stale windows (> 24h)
CREATE INDEX IF NOT EXISTS idx_rate_limits_window_start
  ON public.rate_limits(window_start);

CREATE OR REPLACE FUNCTION public.increment_rate_limit(p_key TEXT, p_window_start TIMESTAMPTZ)
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_count INTEGER;
BEGIN
  -- Opportunistic cleanup of expired windows older than 24 hours (~5% of calls)
  IF random() < 0.05 THEN
    DELETE FROM public.rate_limits WHERE window_start < NOW() - INTERVAL '24 hours';
  END IF;

  INSERT INTO public.rate_limits (key, window_start, count)
  VALUES (p_key, p_window_start, 1)
  ON CONFLICT (key, window_start)
  DO UPDATE SET count = public.rate_limits.count + 1
  RETURNING count INTO new_count;

  RETURN new_count;
END; $$;

REVOKE ALL ON FUNCTION public.increment_rate_limit(TEXT, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;

-- 2. Composite production indexes
CREATE INDEX IF NOT EXISTS idx_courses_published_catalog
  ON public.courses(visibility, is_featured DESC, created_at DESC)
  WHERE status = 'published';

CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at
  ON public.blog_posts(published_at DESC)
  WHERE is_published = TRUE;

CREATE INDEX IF NOT EXISTS idx_testimonials_approved_created
  ON public.testimonials(created_at DESC)
  WHERE is_approved = TRUE;

CREATE INDEX IF NOT EXISTS idx_enrollments_student_status
  ON public.enrollments(student_id, status);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student_quiz
  ON public.quiz_attempts(student_id, quiz_id, status);

CREATE INDEX IF NOT EXISTS idx_lessons_course_published_order
  ON public.lessons(course_id, module_id, order_index)
  WHERE is_published = TRUE;

-- 3. Scope admin-only policies to authenticated role (eliminates anon multiple-permissive overhead)
ALTER POLICY "Admins manage announcements" ON public.announcements TO authenticated;
ALTER POLICY "Admins manage blog posts" ON public.blog_posts TO authenticated;
ALTER POLICY "Admins manage certificates" ON public.certificates TO authenticated;
ALTER POLICY "Only admins view and manage applications" ON public.course_applications TO authenticated;
ALTER POLICY "Admins manage modules" ON public.course_modules TO authenticated;
ALTER POLICY "Only admins/teachers manage courses" ON public.courses TO authenticated;
ALTER POLICY "Admins manage enrollments" ON public.enrollments TO authenticated;
ALTER POLICY resources_admin ON public.lesson_resources TO authenticated;
ALTER POLICY "Admins manage lessons" ON public.lessons TO authenticated;
ALTER POLICY notif_admin ON public.notifications TO authenticated;
ALTER POLICY profiles_admin_update ON public.profiles TO authenticated;
ALTER POLICY "Admins manage options" ON public.quiz_options TO authenticated;
ALTER POLICY options_admin_select ON public.quiz_options TO authenticated;
ALTER POLICY "Admins manage questions" ON public.quiz_questions TO authenticated;
ALTER POLICY questions_admin_select ON public.quiz_questions TO authenticated;
ALTER POLICY "Admins manage quizzes" ON public.quizzes TO authenticated;
ALTER POLICY settings_admin ON public.site_settings TO authenticated;
ALTER POLICY "Admins manage testimonials" ON public.testimonials TO authenticated;
ALTER POLICY roles_admin_insert ON public.user_roles TO authenticated;
ALTER POLICY roles_admin_update ON public.user_roles TO authenticated;
ALTER POLICY roles_admin_delete ON public.user_roles TO authenticated;
ALTER POLICY "Only admins view audit logs" ON public.audit_logs TO authenticated;

-- 4. Tighten storage.objects staff policies
ALTER POLICY storage_staff_read_private ON storage.objects TO authenticated;
ALTER POLICY storage_staff_write ON storage.objects TO authenticated;
ALTER POLICY storage_staff_update ON storage.objects
  TO authenticated
  USING (
    bucket_id = ANY (ARRAY['course-covers'::text, 'blog-images'::text, 'lesson-resources'::text, 'lesson-videos'::text])
    AND public.is_admin_or_teacher()
  );
ALTER POLICY storage_staff_delete ON storage.objects
  TO authenticated
  USING (
    bucket_id = ANY (ARRAY['course-covers'::text, 'blog-images'::text, 'lesson-resources'::text, 'lesson-videos'::text])
    AND public.is_admin_or_teacher()
  );

-- 5. Refresh table statistics for Postgres query planner
ANALYZE public.profiles;
ANALYZE public.user_roles;
ANALYZE public.courses;
ANALYZE public.course_modules;
ANALYZE public.lessons;
ANALYZE public.lesson_resources;
ANALYZE public.enrollments;
ANALYZE public.lesson_progress;
ANALYZE public.quizzes;
ANALYZE public.quiz_questions;
ANALYZE public.quiz_options;
ANALYZE public.quiz_attempts;
ANALYZE public.quiz_answers;
ANALYZE public.placement_attempts;
ANALYZE public.course_applications;
ANALYZE public.notifications;
ANALYZE public.announcements;
ANALYZE public.blog_posts;
ANALYZE public.testimonials;
ANALYZE public.certificates;
ANALYZE public.audit_logs;
ANALYZE public.site_settings;
ANALYZE public.rate_limits;
