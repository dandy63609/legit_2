-- Daily opportunity scraper: finds wait in opportunity_candidates until an admin approves them.
-- The scraper itself has no database access. It calls the scrape-ingest Edge Function, which can
-- only add rows to these three tables.

-- Which of the 16 professions a listing is for. Empty on listings made before this migration.
alter table public.opportunities
  add column if not exists tree_ids text[] not null default '{}'
  constraint opportunities_tree_ids_known check (tree_ids <@ array[
    'jati', 'ulin', 'trembesi', 'bakau', 'mahoni', 'mangga', 'cemara', 'pinus',
    'kenari', 'kayu_manis', 'kelapa', 'ketapang', 'gaharu', 'flamboyan', 'karet', 'cendana'
  ]);

create table if not exists public.scrape_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null,
  finished_at timestamptz not null default now(),
  status text not null check (status in ('ok', 'partial', 'failed')),
  -- {"website": {"found": 0, "new": 0, "read": 0, "items": 0}, "instagram": {...}, "queued": 0}
  counts jsonb not null default '{}',
  errors text[] not null default '{}'
);

create index if not exists idx_scrape_runs_finished on public.scrape_runs (finished_at desc);

create table if not exists public.scrape_seen_urls (
  url_key text primary key,
  source text not null check (source in ('website', 'instagram')),
  seen_at timestamptz not null default now()
);

create table if not exists public.opportunity_candidates (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references public.scrape_runs(id) on delete set null,
  fingerprint text not null unique,
  source text not null check (source in ('website', 'instagram')),
  source_url text not null check (source_url ~ '^https?://'),
  source_handle text not null default '',
  title_id text not null,
  title_en text not null,
  summary_id text not null,
  summary_en text not null,
  organizer text not null,
  category text not null check (category in ('competition', 'certification', 'event')),
  tree_ids text[] not null check (cardinality(tree_ids) >= 1),
  deadline date,
  deadline_quote text not null default '',
  registration_url text check (registration_url ~ '^https?://'),
  flags text[] not null default '{}',
  similar_to text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  opportunity_id uuid references public.opportunities(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null
);

create index if not exists idx_candidates_pending
  on public.opportunity_candidates (deadline) where status = 'pending';
create index if not exists idx_candidates_approved
  on public.opportunity_candidates (reviewed_at) where status = 'approved';

alter table public.scrape_runs enable row level security;
alter table public.scrape_seen_urls enable row level security;
alter table public.opportunity_candidates enable row level security;

create policy "scrape_runs_select_admin"
  on public.scrape_runs for select to authenticated
  using (public.is_legit_admin());

create policy "candidates_select_admin"
  on public.opportunity_candidates for select to authenticated
  using (public.is_legit_admin());

create policy "candidates_update_admin"
  on public.opportunity_candidates for update to authenticated
  using (public.is_legit_admin())
  with check (public.is_legit_admin());

revoke all on public.scrape_runs, public.scrape_seen_urls, public.opportunity_candidates
  from anon, authenticated;
grant select on public.scrape_runs, public.opportunity_candidates to authenticated;
grant update (status, opportunity_id, reviewed_at, reviewed_by)
  on public.opportunity_candidates to authenticated;
grant all on public.scrape_runs, public.scrape_seen_urls, public.opportunity_candidates
  to service_role;

-- Which of these pages should be read today? Web pages are read again after three weeks, because
-- "info lomba" pages change. An Instagram post is only ever read once.
create or replace function public.unseen_scrape_urls(p_keys text[])
returns setof text
language sql
stable
set search_path = public
as $$
  select k from unnest(p_keys) as k
  where not exists (
    select 1 from public.scrape_seen_urls s
    where s.url_key = k
      and (s.source = 'instagram' or s.seen_at > now() - interval '21 days')
  );
$$;

-- Publishes a candidate with the admin's corrections. Both writes happen or neither does.
-- Runs as the caller, so row level security already limits it to admins.
create or replace function public.approve_opportunity_candidate(p_id uuid, p_listing jsonb)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  c public.opportunity_candidates;
  new_id uuid;
begin
  select * into c from public.opportunity_candidates where id = p_id for update;
  if not found then
    raise exception 'candidate_not_found';
  end if;
  if c.status <> 'pending' then
    raise exception 'already_reviewed';
  end if;
  if coalesce((p_listing->>'deadline')::date < (now() at time zone 'Asia/Jakarta')::date, true) then
    raise exception 'deadline_invalid';
  end if;
  if coalesce(jsonb_array_length(p_listing->'tree_ids'), 0) = 0 then
    raise exception 'profession_missing';
  end if;

  insert into public.opportunities (
    title_id, title_en, summary_id, summary_en, organizer, category, parent_clusters, tree_ids,
    deadline, source_type, source_handle, registration_url, created_by
  ) values (
    p_listing->>'title_id',
    p_listing->>'title_en',
    p_listing->>'summary_id',
    p_listing->>'summary_en',
    p_listing->>'organizer',
    p_listing->>'category',
    array(select jsonb_array_elements_text(p_listing->'parent_clusters')),
    array(select jsonb_array_elements_text(p_listing->'tree_ids')),
    (p_listing->>'deadline')::date,
    c.source,
    c.source_handle,
    p_listing->>'registration_url',
    auth.uid()
  ) returning id into new_id;

  update public.opportunity_candidates
    set status = 'approved', opportunity_id = new_id, reviewed_at = now(), reviewed_by = auth.uid()
    where id = p_id;
  return new_id;
end;
$$;

revoke execute on function public.unseen_scrape_urls(text[]) from public, anon, authenticated;
revoke execute on function public.approve_opportunity_candidate(uuid, jsonb) from public, anon;
grant execute on function public.unseen_scrape_urls(text[]) to service_role;
grant execute on function public.approve_opportunity_candidate(uuid, jsonb) to authenticated;
