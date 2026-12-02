-- ==============================================================================
-- COMPLETENESS & BUG FIXES MIGRATION
-- 1. Fix untimed quiz clamping bug in submit_quiz_attempt (time_limit_minutes = 0)
-- 2. Add notification_preferences JSONB column on profiles
-- 3. Add enroll_free_course() RPC for self-enrolling into published free courses
-- 4. Allow authenticated students to submit unapproved testimonials
-- 5. Add atomic increment_rate_limit() RPC for serverless rate limiting
-- ==============================================================================

-- 1. Notification preferences on profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS notification_preferences JSONB NOT NULL
  DEFAULT '{"email_notifications": true, "course_reminders": true}'::jsonb;

-- 2. Fix submit_quiz_attempt when time_limit_minutes = 0 (untimed)
CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(p_attempt_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  a public.quiz_attempts%ROWTYPE;
  q public.quizzes%ROWTYPE;
  correct INTEGER;
  total INTEGER;
  pct NUMERIC;
  max_secs INTEGER;
BEGIN
  SELECT * INTO a FROM public.quiz_attempts WHERE id = p_attempt_id;
  IF NOT FOUND OR (a.student_id <> auth.uid() AND auth.uid() IS NOT NULL) THEN
    RAISE EXCEPTION 'ATTEMPT_NOT_FOUND';
  END IF;
  SELECT * INTO q FROM public.quizzes WHERE id = a.quiz_id;

  IF a.status = 'in_progress' THEN
    UPDATE public.quiz_answers qa SET is_correct = COALESCE(o.is_correct, FALSE)
      FROM public.quiz_options o WHERE qa.attempt_id = a.id AND o.id = qa.selected_option_id;
    UPDATE public.quiz_answers SET is_correct = FALSE WHERE attempt_id = a.id AND selected_option_id IS NULL;

    total := COALESCE(array_length(a.question_order, 1), 0);
    SELECT COUNT(*) INTO correct FROM public.quiz_answers WHERE attempt_id = a.id AND is_correct;
    pct := CASE WHEN total = 0 THEN 0 ELSE ROUND(correct::NUMERIC * 100 / total, 2) END;
    max_secs := CASE
      WHEN q.time_limit_minutes IS NOT NULL AND q.time_limit_minutes > 0 THEN q.time_limit_minutes * 60
      ELSE 2147483647
    END;

    UPDATE public.quiz_attempts SET
      status = 'submitted',
      completed_at = NOW(),
      score = pct,
      passed = pct >= q.passing_percentage,
      correct_answers = correct,
      total_questions = total,
      time_spent_seconds = GREATEST(0, LEAST(EXTRACT(EPOCH FROM (NOW() - started_at))::INT, max_secs))
    WHERE id = a.id RETURNING * INTO a;
  END IF;

  RETURN jsonb_build_object(
    'attempt_id', a.id,
    'score', a.score,
    'passed', a.passed,
    'correct_answers', a.correct_answers,
    'total_questions', a.total_questions,
    'time_spent_seconds', a.time_spent_seconds,
    'show_results', q.show_results_immediately
  );
END; $$;

-- 3. Self-enrollment into published, open, free courses
CREATE OR REPLACE FUNCTION public.enroll_free_course(p_course_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  c public.courses%ROWTYPE;
  e public.enrollments%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED'; END IF;
  SELECT * INTO c FROM public.courses
    WHERE id = p_course_id AND status = 'published' AND is_free = TRUE AND enrollment_open = TRUE;
  IF NOT FOUND THEN RAISE EXCEPTION 'COURSE_NOT_FREE_OR_CLOSED'; END IF;

  INSERT INTO public.enrollments (student_id, course_id, status)
  VALUES (auth.uid(), p_course_id, 'active')
  ON CONFLICT (student_id, course_id) DO NOTHING
  RETURNING * INTO e;

  IF e.id IS NULL THEN
    SELECT * INTO e FROM public.enrollments WHERE student_id = auth.uid() AND course_id = p_course_id;
  END IF;

  RETURN jsonb_build_object('enrollment_id', e.id, 'course_id', e.course_id, 'status', e.status);
END; $$;

REVOKE ALL ON FUNCTION public.enroll_free_course(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enroll_free_course(UUID) TO authenticated;

-- 4. Allow authenticated students to submit unapproved testimonials
DROP POLICY IF EXISTS testimonials_student_insert ON public.testimonials;
CREATE POLICY testimonials_student_insert ON public.testimonials FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND is_approved = FALSE);

-- 5. Atomic rate-limit counter (service role only)
CREATE OR REPLACE FUNCTION public.increment_rate_limit(p_key TEXT, p_window_start TIMESTAMPTZ)
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_count INTEGER;
BEGIN
  INSERT INTO public.rate_limits (key, window_start, count)
  VALUES (p_key, p_window_start, 1)
  ON CONFLICT (key, window_start)
  DO UPDATE SET count = public.rate_limits.count + 1
  RETURNING count INTO new_count;
  RETURN new_count;
END; $$;

REVOKE ALL ON FUNCTION public.increment_rate_limit(TEXT, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;
