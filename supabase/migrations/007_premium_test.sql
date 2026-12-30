-- Premium test: progress is saved by the student, results only by the premium-result function.
-- Does not depend on 005_pohon_pro.sql.

create table if not exists public.premium_drafts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  -- Raw answers by question key, see supabase/functions/_shared/premiumScoring.ts
  answers jsonb not null default '{}'
    check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 16384),
  -- completed_at of the result a retake will replace. A draft that names another result was already
  -- handed in on a different device.
  replaces timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.premium_results (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  tree_id text not null,
  -- The free test's top three this result chose from, closest first
  tree_ids text[] not null check (cardinality(tree_ids) = 3 and tree_id = any (tree_ids)),
  -- Kept so results can be recalculated after expert review
  answers jsonb not null,
  result jsonb not null,
  scoring_version text not null,
  completed_at timestamptz not null default now()
);

alter table public.premium_drafts enable row level security;
alter table public.premium_results enable row level security;

create policy "premium_drafts_own"
  on public.premium_drafts for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "premium_results_select_own"
  on public.premium_results for select to authenticated
  using ((select auth.uid()) = user_id);

-- Second lock besides RLS: nobody but the function can write a result.
revoke all on public.premium_drafts, public.premium_results from anon, authenticated;
grant select, insert, update, delete on public.premium_drafts to authenticated;
grant select on public.premium_results to authenticated;
grant all on public.premium_drafts, public.premium_results to service_role;
