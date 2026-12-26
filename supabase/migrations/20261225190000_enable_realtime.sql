DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'student_inbox'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.student_inbox;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'written_submissions'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.written_submissions;
    END IF;
  END IF;
END
$$;
