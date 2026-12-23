-- Pohon Pro: one-time passes paid through Midtrans, the personal curriculum and the Tunas chat.
-- Students can only read their own rows. Orders, access and chat are written by Edge Functions.

create table if not exists public.pro_orders (
  id text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('monthly', 'yearly')),
  months integer not null check (months > 0),
  amount integer not null check (amount > 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'refunded')),
  redirect_url text,
  payment_type text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_pro_orders_user_created
  on public.pro_orders (user_id, created_at desc);

create table if not exists public.pro_access (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists public.pro_curricula (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  tree_id text not null,
  phases jsonb not null,
  completed text[] not null default '{}',
  generated_at timestamptz not null default now()
);

create table if not exists public.pro_chat_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_pro_chat_user_id
  on public.pro_chat_messages (user_id, id desc);

alter table public.pro_orders enable row level security;
alter table public.pro_access enable row level security;
alter table public.pro_curricula enable row level security;
alter table public.pro_chat_messages enable row level security;

create policy "pro_orders_select_own_or_admin"
  on public.pro_orders for select to authenticated
  using ((select auth.uid()) = user_id or public.is_legit_admin());

create policy "pro_access_select_own_or_admin"
  on public.pro_access for select to authenticated
  using ((select auth.uid()) = user_id or public.is_legit_admin());

create policy "pro_curricula_select_own"
  on public.pro_curricula for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "pro_curricula_update_own"
  on public.pro_curricula for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "pro_chat_select_own"
  on public.pro_chat_messages for select to authenticated
  using ((select auth.uid()) = user_id);

-- Second lock besides RLS: no write grants, except ticking off curriculum steps.
revoke all on public.pro_orders, public.pro_access, public.pro_curricula, public.pro_chat_messages
  from anon, authenticated;
grant select on public.pro_orders, public.pro_access, public.pro_curricula, public.pro_chat_messages
  to authenticated;
grant update (completed) on public.pro_curricula to authenticated;
grant all on public.pro_orders, public.pro_access, public.pro_curricula, public.pro_chat_messages
  to service_role;

-- Applies one Midtrans status to an order. Safe to call repeatedly: Midtrans resends
-- notifications, and access must only be extended once per order.
create or replace function public.apply_pro_payment(
  p_order_id text,
  p_status text,
  p_payment_type text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.pro_orders;
begin
  select * into o from public.pro_orders where id = p_order_id for update;
  if not found then
    return 'unknown_order';
  end if;

  if p_status = 'paid' and o.status in ('pending', 'failed') then
    update public.pro_orders
      set status = 'paid', paid_at = now(), payment_type = p_payment_type
      where id = o.id;
    -- Buying again while still active adds time to the end
    insert into public.pro_access as a (user_id, expires_at)
      values (o.user_id, now() + make_interval(months => o.months))
      on conflict (user_id) do update
        set expires_at = greatest(a.expires_at, now()) + make_interval(months => o.months);
    return 'paid';
  end if;

  if p_status = 'refunded' and o.status = 'paid' then
    update public.pro_orders set status = 'refunded' where id = o.id;
    update public.pro_access
      set expires_at = expires_at - make_interval(months => o.months)
      where user_id = o.user_id;
    return 'refunded';
  end if;

  if p_status = 'failed' and o.status = 'pending' then
    update public.pro_orders set status = 'failed' where id = o.id;
    return 'failed';
  end if;

  return 'unchanged';
end;
$$;

-- Saves a student's question if they still have quota today (Jakarta time).
-- Returns the new message id, or null when the daily limit is reached.
create or replace function public.add_pro_question(
  p_user_id uuid,
  p_content text,
  p_daily_limit integer
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id bigint;
begin
  -- Serialises parallel requests from the same student
  perform 1 from public.pro_access where user_id = p_user_id for update;

  if (
    select count(*) from public.pro_chat_messages
    where user_id = p_user_id
      and role = 'user'
      and created_at >= date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'
  ) >= p_daily_limit then
    return null;
  end if;

  insert into public.pro_chat_messages (user_id, role, content)
    values (p_user_id, 'user', p_content)
    returning id into new_id;
  return new_id;
end;
$$;

revoke execute on function public.apply_pro_payment(text, text, text) from public, anon, authenticated;
revoke execute on function public.add_pro_question(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.apply_pro_payment(text, text, text) to service_role;
grant execute on function public.add_pro_question(uuid, text, integer) to service_role;
