-- Legit Free-Tier MVP v1.2.0: Auth profile trigger, cloud quiz drafts, user todos, and live admin analytics RPC

create table if not exists public.quiz_drafts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  position integer not null default 0 check (position >= 0 and position <= 44),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  subtitle text not null default '',
  due_label text not null default '',
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.quiz_drafts enable row level security;
alter table public.user_todos enable row level security;

create policy "quiz_drafts_select_own_or_admin"
  on public.quiz_drafts for select
  using ((select auth.uid()) = user_id or public.is_legit_admin());

create policy "quiz_drafts_insert_own"
  on public.quiz_drafts for insert
  with check ((select auth.uid()) = user_id);

create policy "quiz_drafts_update_own"
  on public.quiz_drafts for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "quiz_drafts_delete_own"
  on public.quiz_drafts for delete
  using ((select auth.uid()) = user_id);

create policy "user_todos_select_own"
  on public.user_todos for select
  using ((select auth.uid()) = user_id);

create policy "user_todos_insert_own"
  on public.user_todos for insert
  with check ((select auth.uid()) = user_id);

create policy "user_todos_update_own"
  on public.user_todos for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "user_todos_delete_own"
  on public.user_todos for delete
  using ((select auth.uid()) = user_id);

create index if not exists idx_user_todos_user_created
  on public.user_todos (user_id, created_at desc);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  resolved_name text := coalesce(
    nullif(trim(meta->>'name'), ''),
    nullif(trim(meta->>'full_name'), ''),
    split_part(coalesce(new.email, 'mahasiswa'), '@', 1)
  );
begin
  insert into public.profiles (id, name, email, university, semester, role)
  values (
    new.id,
    resolved_name,
    lower(coalesce(new.email, '')),
    coalesce(trim(meta->>'university'), ''),
    coalesce(trim(meta->>'semester'), '1'),
    'student'
  )
  on conflict (id) do update
    set
      name = case when excluded.name <> '' then excluded.name else public.profiles.name end,
      university = case when excluded.university <> '' then excluded.university else public.profiles.university end,
      semester = case when excluded.semester <> '' then excluded.semester else public.profiles.semester end;
  return new;
end;
$$;

create trigger trg_on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.get_admin_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_legit_admin() then
    raise exception 'Forbidden: admin access required';
  end if;

  with daily_days as (
    select generate_series(
      (now() at time zone 'Asia/Jakarta')::date - interval '9 days',
      (now() at time zone 'Asia/Jakarta')::date,
      interval '1 day'
    )::date as day
  ),
  daily_counts as (
    select
      d.day,
      to_char(d.day, 'DD Mon') as label,
      count(p.id)::int as value
    from daily_days d
    left join public.profiles p
      on (p.created_at at time zone 'Asia/Jakarta')::date = d.day
     and p.role = 'student'
    group by d.day
    order by d.day
  ),
  monthly_months as (
    select generate_series(
      date_trunc('month', (now() at time zone 'Asia/Jakarta')::date) - interval '5 months',
      date_trunc('month', (now() at time zone 'Asia/Jakarta')::date),
      interval '1 month'
    )::date as month_start
  ),
  monthly_counts as (
    select
      m.month_start,
      to_char(m.month_start, 'Mon') as label,
      count(p.id)::int as value
    from monthly_months m
    left join public.profiles p
      on date_trunc('month', (p.created_at at time zone 'Asia/Jakarta')::date) = m.month_start
     and p.role = 'student'
    group by m.month_start
    order by m.month_start
  )
  select jsonb_build_object(
    'total_students', (select count(*)::int from public.profiles where role = 'student'),
    'completed_assessments', (select count(*)::int from public.quiz_results),
    'active_drafts', (select count(*)::int from public.quiz_drafts),
    'active_opportunities', (select count(*)::int from public.opportunities where is_archived = false),
    'archived_opportunities', (select count(*)::int from public.opportunities where is_archived = true),
    'daily_signups', coalesce((select jsonb_agg(jsonb_build_object('label', label, 'value', value)) from daily_counts), '[]'::jsonb),
    'monthly_signups', coalesce((select jsonb_agg(jsonb_build_object('label', label, 'value', value)) from monthly_counts), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;
