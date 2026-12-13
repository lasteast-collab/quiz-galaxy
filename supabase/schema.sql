-- ════════════════════════════════════════════════════════════════════
--  AI Learning Universe — Supabase schema (run once in SQL Editor)
--  Private platform: 1 teacher + 2 students. No public sign-up.
-- ════════════════════════════════════════════════════════════════════

create table if not exists public.profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  role       text not null check (role in ('teacher','student')),
  student_id text
);

-- Teacher-authored content: subjects, topics, questions, sets, games, settings
create table if not exists public.items (
  id         text primary key,
  kind       text not null check (kind in ('subject','topic','question','set','game','settings')),
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists items_kind_idx on public.items(kind);

create table if not exists public.students (
  id   text primary key,
  data jsonb not null
);

create table if not exists public.activity (
  id         text primary key,
  student_id text not null references public.students(id) on delete cascade,
  data       jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists activity_student_idx on public.activity(student_id);

-- Helpers (security definer so policies can read profiles safely)
create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where user_id = auth.uid() and role = 'teacher') $$;

create or replace function public.my_student_id() returns text
language sql stable security definer set search_path = public as
$$ select student_id from profiles where user_id = auth.uid() and role = 'student' $$;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where user_id = auth.uid()) $$;

alter table public.profiles enable row level security;
alter table public.items    enable row level security;
alter table public.students enable row level security;
alter table public.activity enable row level security;

-- profiles: you can read your own; the teacher can read all. Only the SQL editor/service role writes them.
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (user_id = auth.uid() or public.is_teacher());

-- items: every member reads; only the teacher writes.
drop policy if exists items_read on public.items;
create policy items_read  on public.items for select to authenticated using (public.is_member());
drop policy if exists items_write on public.items;
create policy items_write on public.items for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- students: members read both profiles (needed for competition); a student updates only their own row.
drop policy if exists students_read on public.students;
create policy students_read on public.students for select to authenticated using (public.is_member());
drop policy if exists students_teacher on public.students;
create policy students_teacher on public.students for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists students_self on public.students;
create policy students_self on public.students for update to authenticated using (id = public.my_student_id()) with check (id = public.my_student_id());

-- activity: members read (leaderboard/competition); students insert their own results, or a
-- two-player result that names them as the opponent; only the teacher deletes (reset progress).
drop policy if exists activity_read on public.activity;
create policy activity_read on public.activity for select to authenticated using (public.is_member());
drop policy if exists activity_insert on public.activity;
create policy activity_insert on public.activity for insert to authenticated with check (
  public.is_teacher() or student_id = public.my_student_id() or (data->>'opponentId') = public.my_student_id()
);
drop policy if exists activity_teacher on public.activity;
create policy activity_teacher on public.activity for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- The two student profiles (ids must match profiles.student_id below)
insert into public.students (id, data) values
  ('st_1', '{"id":"st_1","name":"Aya","avatar":"👩‍🚀","color":"#a855f7","pin":"","xp":0,"badges":[],"streak":0}'),
  ('st_2', '{"id":"st_2","name":"Dareen","avatar":"🦄","color":"#22d3ee","pin":"","xp":0,"badges":[],"streak":0}')
on conflict (id) do nothing;

-- ── After creating the 3 users in Authentication → Users, link them (replace the emails): ──
-- insert into public.profiles (user_id, role, student_id)
--   select id, 'teacher', null   from auth.users where email = 'teacher@example.com'
--   union all
--   select id, 'student', 'st_1' from auth.users where email = 'aya@example.com'
--   union all
--   select id, 'student', 'st_2' from auth.users where email = 'dareen@example.com'
-- on conflict (user_id) do update set role = excluded.role, student_id = excluded.student_id;
