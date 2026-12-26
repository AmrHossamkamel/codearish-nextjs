-- 1. Unlimited Videos Playlist Table (no limit per track or lesson)
create table if not exists public.track_videos (
  id bigint generated always as identity primary key,
  track_id text not null references public.tracks(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete set null,
  title text not null,
  description text not null default '',
  video_src text not null,
  duration_label text not null default '1 دقيقة',
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

create index if not exists track_videos_track_idx on public.track_videos (track_id, sort_order);

alter table public.track_videos enable row level security;
grant select, insert, update, delete on table public.track_videos to authenticated;

create policy "track_videos_select_authenticated"
  on public.track_videos for select
  to authenticated
  using (true);

create policy "track_videos_insert_admin"
  on public.track_videos for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "track_videos_update_admin"
  on public.track_videos for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "track_videos_delete_admin"
  on public.track_videos for delete
  to authenticated
  using ((select private.is_admin()));

-- 2. Extend quiz_questions to support both MCQ (auto-graded) & Written (Admin-reviewed)
alter table public.quiz_questions
  add column if not exists question_type text not null default 'mcq' check (question_type in ('mcq', 'written'));

-- 3. Student Written Submissions (for Admin review & grading)
create table if not exists public.written_submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null default 'طالب',
  track_id text not null references public.tracks(id) on delete cascade,
  question_id bigint not null references public.quiz_questions(id) on delete cascade,
  question_text text not null,
  student_answer text not null check (char_length(trim(student_answer)) >= 2),
  status text not null default 'pending' check (status in ('pending', 'approved', 'needs_revision')),
  admin_feedback text not null default '',
  admin_score integer check (admin_score is null or (admin_score >= 0 and admin_score <= 100)),
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists written_submissions_status_idx on public.written_submissions (status, created_at desc);
create index if not exists written_submissions_user_idx on public.written_submissions (user_id, created_at desc);

create or replace function private.stamp_submission_student()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  select full_name into v_name from public.profiles where id = new.user_id;
  new.student_name := coalesce(nullif(trim(v_name), ''), 'طالب كود عريش');
  return new;
end;
$$;

create trigger written_submissions_stamp_student
  before insert on public.written_submissions
  for each row execute function private.stamp_submission_student();

alter table public.written_submissions enable row level security;
grant select, insert, update, delete on table public.written_submissions to authenticated;

create policy "written_submissions_select_own_or_admin"
  on public.written_submissions for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "written_submissions_insert_own"
  on public.written_submissions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "written_submissions_update_admin"
  on public.written_submissions for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "written_submissions_delete_admin"
  on public.written_submissions for delete
  to authenticated
  using ((select private.is_admin()));

-- 4. Student Inbox Messages (Admin feedback & review notifications)
create table if not exists public.student_inbox (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null default 'مشرف الأكاديمية',
  subject text not null,
  body text not null,
  submission_id bigint references public.written_submissions(id) on delete set null,
  status_tag text not null default 'feedback' check (status_tag in ('approved', 'needs_revision', 'feedback')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists student_inbox_user_idx on public.student_inbox (user_id, created_at desc);

alter table public.student_inbox enable row level security;
grant select, insert, update, delete on table public.student_inbox to authenticated;

create policy "inbox_select_own_or_admin"
  on public.student_inbox for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "inbox_insert_admin"
  on public.student_inbox for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "inbox_update_own_read"
  on public.student_inbox for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "inbox_delete_own_or_admin"
  on public.student_inbox for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));
