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
