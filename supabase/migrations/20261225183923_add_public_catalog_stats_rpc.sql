CREATE OR REPLACE FUNCTION public.get_public_catalog_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'total_tracks', (SELECT count(*)::int FROM public.tracks),
    'total_videos', (SELECT count(*)::int FROM public.track_videos),
    'total_lessons', (SELECT count(*)::int FROM public.lessons),
    'total_questions', (SELECT count(*)::int FROM public.quiz_questions),
    'per_track', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'track_id', t.id,
          'video_count', COALESCE(v.cnt, 0),
          'lesson_count', COALESCE(l.cnt, 0)
        )
        ORDER BY t.sort_order, t.id
      )
      FROM public.tracks t
      LEFT JOIN (
        SELECT track_id, count(*)::int AS cnt FROM public.track_videos GROUP BY track_id
      ) v ON v.track_id = t.id
      LEFT JOIN (
        SELECT track_id, count(*)::int AS cnt FROM public.lessons GROUP BY track_id
      ) l ON l.track_id = t.id
    ), '[]'::jsonb)
  );
$$;

REVOKE ALL ON FUNCTION public.get_public_catalog_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_catalog_stats() TO anon, authenticated;
