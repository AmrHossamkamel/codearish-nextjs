-- CodeArish Complete Database Schema (PostgreSQL / Supabase)
-- Paste into any fresh Supabase SQL Editor and click Run, or run: npm run db:setup

-- ============================================================
-- Migration: 20261224020248_init_arish_code_academy_schema.sql
-- ============================================================
create schema if not exists private;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'طالب جديد',
  university text not null default 'كلية الحاسبات والمعلومات - جامعة العريش',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
grant select, insert, update on table public.profiles to authenticated;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create table if not exists public.lesson_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null check (track_id in ('html', 'css', 'js')),
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

alter table public.lesson_progress enable row level security;
grant select, insert, update, delete on table public.lesson_progress to authenticated;

create policy "lesson_progress_select_own"
  on public.lesson_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "lesson_progress_insert_own"
  on public.lesson_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "lesson_progress_update_own"
  on public.lesson_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "lesson_progress_delete_own"
  on public.lesson_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.quiz_results (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null check (track_id in ('html', 'css', 'js')),
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  percentage integer not null check (percentage >= 0 and percentage <= 100),
  completed_at timestamptz not null default now(),
  unique (user_id, track_id)
);

alter table public.quiz_results enable row level security;
grant select, insert, update, delete on table public.quiz_results to authenticated;

create policy "quiz_results_select_own"
  on public.quiz_results for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "quiz_results_insert_own"
  on public.quiz_results for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "quiz_results_update_own"
  on public.quiz_results for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "quiz_results_delete_own"
  on public.quiz_results for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.saved_snippets (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  html_code text not null default '',
  css_code text not null default '',
  js_code text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists saved_snippets_user_id_idx on public.saved_snippets (user_id);

alter table public.saved_snippets enable row level security;
grant select, insert, update, delete on table public.saved_snippets to authenticated;

create policy "saved_snippets_select_own"
  on public.saved_snippets for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_snippets_insert_own"
  on public.saved_snippets for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_snippets_update_own"
  on public.saved_snippets for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "saved_snippets_delete_own"
  on public.saved_snippets for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- Migration: 20261224024548_v2_dynamic_cms_and_rbac.sql
-- ============================================================
-- 1. Extend public.profiles with role (student | admin) and preferred_track
alter table public.profiles
  add column if not exists role text not null default 'student' check (role in ('student', 'admin')),
  add column if not exists preferred_track text not null default 'html';

-- Prevent authenticated users from escalating their own role directly
create or replace function private.prevent_role_escalation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and current_user in ('authenticated', 'anon') then
    raise exception 'Direct role modification is not permitted';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function private.prevent_role_escalation();

-- 2. Update auth signup trigger to handle role (with admin code ARISH2026), university, and preferred_track
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_requested_role text;
  v_admin_code text;
  v_final_role text := 'student';
  v_track text;
  v_university text;
begin
  v_requested_role := lower(trim(coalesce(new.raw_user_meta_data->>'requested_role', 'student')));
  v_admin_code := upper(trim(coalesce(new.raw_user_meta_data->>'admin_code', '')));
  if v_requested_role = 'admin' and v_admin_code = 'ARISH2026' then
    v_final_role := 'admin';
  end if;

  v_track := lower(trim(coalesce(new.raw_user_meta_data->>'preferred_track', 'html')));
  if v_track = '' then
    v_track := 'html';
  end if;

  v_university := coalesce(
    nullif(trim(new.raw_user_meta_data->>'university'), ''),
    'كلية الحاسبات والمعلومات - جامعة العريش'
  );

  insert into public.profiles (id, full_name, university, role, preferred_track)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    v_university,
    v_final_role,
    v_track
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    university = excluded.university,
    preferred_track = excluded.preferred_track;

  return new;
end;
$$;

-- 3. Admin helper in private schema (not exposed via Data API)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- 4. Dynamic CMS table: public.tracks (Categories)
create table if not exists public.tracks (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9_-]{0,31}$'),
  title text not null,
  short_title text not null,
  description text not null default '',
  accent_color text not null default '#F5A623',
  icon_text text not null default '</>',
  sort_order integer not null default 10,
  preview_topics jsonb not null default '[]'::jsonb,
  video_src text not null default '',
  video_title text not null default '',
  has_video boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.tracks enable row level security;
grant select on table public.tracks to anon, authenticated;
grant insert, update, delete on table public.tracks to authenticated;

create policy "tracks_select_public"
  on public.tracks for select
  to anon, authenticated
  using (true);

create policy "tracks_insert_admin"
  on public.tracks for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "tracks_update_admin"
  on public.tracks for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "tracks_delete_admin"
  on public.tracks for delete
  to authenticated
  using ((select private.is_admin()));

-- 5. Dynamic CMS table: public.lessons (Auth-Gated: authenticated ONLY!)
create table if not exists public.lessons (
  id text primary key,
  track_id text not null references public.tracks(id) on delete cascade,
  title text not null,
  duration text not null default '5 دقائق',
  summary text not null default '',
  points jsonb not null default '[]'::jsonb,
  code_title text not null default 'example.html',
  code text not null default '',
  playground_html text not null default '',
  playground_css text not null default '',
  playground_js text not null default '',
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

create index if not exists lessons_track_order_idx on public.lessons (track_id, sort_order);

alter table public.lessons enable row level security;
grant select, insert, update, delete on table public.lessons to authenticated;

create policy "lessons_select_authenticated"
  on public.lessons for select
  to authenticated
  using (true);

create policy "lessons_insert_admin"
  on public.lessons for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "lessons_update_admin"
  on public.lessons for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "lessons_delete_admin"
  on public.lessons for delete
  to authenticated
  using ((select private.is_admin()));

-- 6. Dynamic CMS table: public.quiz_questions (Auth-Gated: authenticated ONLY!)
create table if not exists public.quiz_questions (
  id bigint generated always as identity primary key,
  track_id text not null references public.tracks(id) on delete cascade,
  question text not null,
  options jsonb not null,
  answer_index integer not null check (answer_index >= 0 and answer_index <= 3),
  explanation text not null default '',
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

create index if not exists quiz_questions_track_order_idx on public.quiz_questions (track_id, sort_order);

alter table public.quiz_questions enable row level security;
grant select, insert, update, delete on table public.quiz_questions to authenticated;

create policy "quiz_questions_select_authenticated"
  on public.quiz_questions for select
  to authenticated
  using (true);

create policy "quiz_questions_insert_admin"
  on public.quiz_questions for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "quiz_questions_update_admin"
  on public.quiz_questions for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "quiz_questions_delete_admin"
  on public.quiz_questions for delete
  to authenticated
  using ((select private.is_admin()));

-- 7. Public Storage bucket for brand assets (confirmation email PNG logo)
insert into storage.buckets (id, name, public)
values ('brand-assets', 'brand-assets', true)
on conflict (id) do update set public = true;

create policy "brand_assets_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'brand-assets');

create policy "brand_assets_admin_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'brand-assets' and (select private.is_admin()));

-- ============================================================
-- Migration: 20261224024648_v2_dynamic_track_foreign_keys.sql
-- ============================================================
alter table public.lesson_progress
  drop constraint if exists lesson_progress_track_id_check,
  add constraint lesson_progress_track_id_fkey
    foreign key (track_id) references public.tracks(id) on delete cascade;

alter table public.quiz_results
  drop constraint if exists quiz_results_track_id_check,
  add constraint quiz_results_track_id_fkey
    foreign key (track_id) references public.tracks(id) on delete cascade;

-- ============================================================
-- Migration: 20261224041551_v2_course_videos_storage.sql
-- ============================================================
-- Create public Storage bucket for Admin-uploaded course videos (up to 50 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-videos',
  'course-videos',
  true,
  52428800,
  array['video/mp4', 'video/webm', 'video/ogg']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read so authenticated students & video tags stream smoothly
create policy "course_videos_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'course-videos');

-- Admin-only upload, replace (upsert requires SELECT + INSERT + UPDATE), and delete
create policy "course_videos_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'course-videos' and (select private.is_admin()));

create policy "course_videos_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'course-videos' and (select private.is_admin()))
  with check (bucket_id = 'course-videos' and (select private.is_admin()));

create policy "course_videos_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'course-videos' and (select private.is_admin()));

-- ============================================================
-- Migration: 20261224162130_v3_practical_learning_engine.sql
-- ============================================================
-- 1. Interactive Auto-Graded Coding Challenges (1 per lesson)
create table if not exists public.coding_challenges (
  id text primary key,
  lesson_id text not null references public.lessons(id) on delete cascade,
  track_id text not null references public.tracks(id) on delete cascade,
  prompt text not null,
  hint text not null default '',
  starter_html text not null default '',
  starter_css text not null default '',
  starter_js text not null default '',
  solution_html text not null default '',
  solution_css text not null default '',
  solution_js text not null default '',
  tests jsonb not null default '[]'::jsonb,
  xp_reward integer not null default 50 check (xp_reward >= 0),
  created_at timestamptz not null default now()
);

create index if not exists coding_challenges_lesson_idx on public.coding_challenges (lesson_id);

alter table public.coding_challenges enable row level security;
grant select, insert, update, delete on table public.coding_challenges to authenticated;

create policy "challenges_select_authenticated"
  on public.coding_challenges for select
  to authenticated
  using (true);

create policy "challenges_insert_admin"
  on public.coding_challenges for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "challenges_update_admin"
  on public.coding_challenges for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "challenges_delete_admin"
  on public.coding_challenges for delete
  to authenticated
  using ((select private.is_admin()));

-- 2. Student Challenge Submissions
create table if not exists public.challenge_submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id text not null references public.coding_challenges(id) on delete cascade,
  track_id text not null references public.tracks(id) on delete cascade,
  passed boolean not null default false,
  passed_tests integer not null default 0,
  total_tests integer not null default 0,
  xp_earned integer not null default 0,
  submitted_html text not null default '',
  submitted_css text not null default '',
  submitted_js text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);

alter table public.challenge_submissions enable row level security;
grant select, insert, update, delete on table public.challenge_submissions to authenticated;

create policy "submissions_select_own_or_admin"
  on public.challenge_submissions for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "submissions_insert_own"
  on public.challenge_submissions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "submissions_update_own"
  on public.challenge_submissions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "submissions_delete_own"
  on public.challenge_submissions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Personal Cloud Lesson Notes (Strictly Private per Student)
create table if not exists public.lesson_notes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

alter table public.lesson_notes enable row level security;
grant select, insert, update, delete on table public.lesson_notes to authenticated;

create policy "notes_select_own"
  on public.lesson_notes for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "notes_insert_own"
  on public.lesson_notes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "notes_update_own"
  on public.lesson_notes for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "notes_delete_own"
  on public.lesson_notes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Lesson Q&A Discussions (with anti-spoofing author trigger)
create table if not exists public.lesson_comments (
  id bigint generated always as identity primary key,
  lesson_id text not null references public.lessons(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'طالب',
  author_role text not null default 'student' check (author_role in ('student', 'admin')),
  body text not null check (char_length(trim(body)) >= 2 and char_length(body) <= 1000),
  created_at timestamptz not null default now()
);

create index if not exists lesson_comments_lesson_idx on public.lesson_comments (lesson_id, created_at desc);

create or replace function private.stamp_comment_author()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_role text;
begin
  select full_name, role into v_name, v_role
  from public.profiles
  where id = new.user_id;

  new.author_name := coalesce(nullif(trim(v_name), ''), 'طالب كود عريش');
  new.author_role := coalesce(v_role, 'student');
  return new;
end;
$$;

create trigger lesson_comments_stamp_author
  before insert on public.lesson_comments
  for each row execute function private.stamp_comment_author();

alter table public.lesson_comments enable row level security;
grant select, insert, delete on table public.lesson_comments to authenticated;

create policy "comments_select_authenticated"
  on public.lesson_comments for select
  to authenticated
  using (true);

create policy "comments_insert_own"
  on public.lesson_comments for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "comments_delete_own_or_admin"
  on public.lesson_comments for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- 5. Safe Authenticated Leaderboard RPC (Zero PII emails exposed)
create or replace function public.get_leaderboard()
returns table (
  user_id uuid,
  full_name text,
  university text,
  role text,
  lessons_done bigint,
  challenges_solved bigint,
  quizzes_passed bigint,
  total_xp bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  return query
  select
    p.id as user_id,
    p.full_name,
    p.university,
    p.role,
    coalesce(lp.cnt, 0)::bigint as lessons_done,
    coalesce(cs.cnt, 0)::bigint as challenges_solved,
    coalesce(qr.cnt, 0)::bigint as quizzes_passed,
    (coalesce(lp.cnt, 0) * 20 + coalesce(cs.xp, 0) + coalesce(qr.cnt, 0) * 100)::bigint as total_xp
  from public.profiles p
  left join (
    select lp1.user_id, count(*) as cnt from public.lesson_progress lp1 group by lp1.user_id
  ) lp on lp.user_id = p.id
  left join (
    select cs1.user_id, count(*) as cnt, coalesce(sum(cs1.xp_earned), 0) as xp
    from public.challenge_submissions cs1
    where cs1.passed = true
    group by cs1.user_id
  ) cs on cs.user_id = p.id
  left join (
    select qr1.user_id, count(*) as cnt
    from public.quiz_results qr1
    where qr1.percentage >= 60
    group by qr1.user_id
  ) qr on qr.user_id = p.id
  order by total_xp desc, lessons_done desc, p.created_at asc
  limit 50;
end;
$$;

revoke execute on function public.get_leaderboard() from public, anon;
grant execute on function public.get_leaderboard() to authenticated;

-- 6. Safe Admin-Only Student Analytics RPC
create or replace function public.get_admin_student_analytics()
returns table (
  user_id uuid,
  full_name text,
  email text,
  university text,
  role text,
  preferred_track text,
  lessons_done bigint,
  challenges_solved bigint,
  quizzes_passed bigint,
  avg_quiz_pct integer,
  snippets_count bigint,
  total_xp bigint,
  joined_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Admin privileges required';
  end if;

  return query
  select
    p.id as user_id,
    p.full_name,
    coalesce(u.email::text, '') as email,
    p.university,
    p.role,
    p.preferred_track,
    coalesce(lp.cnt, 0)::bigint as lessons_done,
    coalesce(cs.cnt, 0)::bigint as challenges_solved,
    coalesce(qr.passed_cnt, 0)::bigint as quizzes_passed,
    coalesce(qr.avg_pct, 0)::integer as avg_quiz_pct,
    coalesce(sn.cnt, 0)::bigint as snippets_count,
    (coalesce(lp.cnt, 0) * 20 + coalesce(cs.xp, 0) + coalesce(qr.passed_cnt, 0) * 100)::bigint as total_xp,
    p.created_at as joined_at
  from public.profiles p
  left join auth.users u on u.id = p.id
  left join (
    select lp1.user_id, count(*) as cnt from public.lesson_progress lp1 group by lp1.user_id
  ) lp on lp.user_id = p.id
  left join (
    select cs1.user_id, count(*) as cnt, coalesce(sum(cs1.xp_earned), 0) as xp
    from public.challenge_submissions cs1
    where cs1.passed = true
    group by cs1.user_id
  ) cs on cs.user_id = p.id
  left join (
    select qr1.user_id,
           count(*) filter (where qr1.percentage >= 60) as passed_cnt,
           round(avg(qr1.percentage))::integer as avg_pct
    from public.quiz_results qr1
    group by qr1.user_id
  ) qr on qr.user_id = p.id
  left join (
    select sn1.user_id, count(*) as cnt from public.saved_snippets sn1 group by sn1.user_id
  ) sn on sn.user_id = p.id
  order by total_xp desc, p.created_at desc;
end;
$$;

revoke execute on function public.get_admin_student_analytics() from public, anon;
grant execute on function public.get_admin_student_analytics() to authenticated;

-- ============================================================
-- Migration: 20261224165241_v4_unlimited_videos_written_reviews_inbox.sql
-- ============================================================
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

-- ============================================================
-- Migration: 20261225183923_add_public_catalog_stats_rpc.sql
-- ============================================================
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

-- ============================================================
-- Migration: 20261225185718_add_admin_grade_written_submission_rpc.sql
-- ============================================================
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

-- ============================================================
-- Migration: 20261225190000_enable_realtime.sql
-- ============================================================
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
