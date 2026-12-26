CREATE OR REPLACE FUNCTION public.admin_grade_written_submission(
  p_submission_id bigint,
  p_status text,
  p_score integer,
  p_feedback text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id uuid := auth.uid();
  v_sender_name text;
  v_sub record;
  v_track_title text;
  v_subject text;
  v_body text;
  v_existing_pct integer;
  v_clamped_score integer := GREATEST(0, LEAST(100, COALESCE(p_score, 0)));
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required';
  END IF;

  IF p_status NOT IN ('approved', 'needs_revision', 'pending') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  SELECT * INTO v_sub FROM public.written_submissions WHERE id = p_submission_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Submission not found';
  END IF;

  SELECT full_name INTO v_sender_name FROM public.profiles WHERE id = v_admin_id;
  v_sender_name := COALESCE(NULLIF(trim(v_sender_name), ''), 'مشرف أكاديمية كود عريش');

  SELECT short_title INTO v_track_title FROM public.tracks WHERE id = v_sub.track_id;
  v_track_title := COALESCE(v_track_title, upper(v_sub.track_id));

  UPDATE public.written_submissions
  SET
    status = p_status,
    admin_score = v_clamped_score,
    admin_feedback = trim(p_feedback),
    reviewed_by = v_admin_id,
    reviewed_at = now()
  WHERE id = p_submission_id;

  v_subject := CASE
    WHEN p_status = 'approved' THEN format('تم قبول إجابتك ✓ (%s%%) — مسار %s', v_clamped_score, v_track_title)
    ELSE format('ملاحظات مراجعة على إجابتك (%s%%) — مسار %s', v_clamped_score, v_track_title)
  END;

  v_body := format(
    E'السؤال: %s\n\nتعقيب المشرف:\n%s\n\nالتقدير المعتمد: %s%%',
    v_sub.question_text,
    trim(p_feedback),
    v_clamped_score
  );

  INSERT INTO public.student_inbox (
    user_id, submission_id, sender_name, subject, body, status_tag, is_read
  ) VALUES (
    v_sub.user_id, v_sub.id, v_sender_name, v_subject, v_body, p_status, false
  );

  IF p_status = 'approved' AND v_clamped_score > 0 THEN
    SELECT percentage INTO v_existing_pct
    FROM public.quiz_results
    WHERE user_id = v_sub.user_id AND track_id = v_sub.track_id;

    IF v_existing_pct IS NULL OR v_clamped_score > v_existing_pct THEN
      INSERT INTO public.quiz_results (user_id, track_id, score, total_questions, percentage, completed_at)
      VALUES (v_sub.user_id, v_sub.track_id, v_clamped_score, 100, v_clamped_score, now())
      ON CONFLICT (user_id, track_id)
      DO UPDATE SET
        score = EXCLUDED.score,
        total_questions = EXCLUDED.total_questions,
        percentage = EXCLUDED.percentage,
        completed_at = EXCLUDED.completed_at;
    END IF;
  END IF;

  RETURN jsonb_build_object('ok', true, 'score', v_clamped_score, 'status', p_status);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_grade_written_submission(bigint, text, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_grade_written_submission(bigint, text, integer, text) TO authenticated;
