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
