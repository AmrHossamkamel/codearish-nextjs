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
