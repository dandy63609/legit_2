-- Premium (working name "Pohon Pro"): one-time passes paid through Midtrans.
-- Students can only read their own rows. Orders and access are written by Edge Functions.
-- Independent of 006 and 007, which were applied to the live project first.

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

alter table public.pro_orders enable row level security;
alter table public.pro_access enable row level security;

create policy "pro_orders_select_own_or_admin"
  on public.pro_orders for select to authenticated
  using ((select auth.uid()) = user_id or public.is_legit_admin());

create policy "pro_access_select_own_or_admin"
  on public.pro_access for select to authenticated
  using ((select auth.uid()) = user_id or public.is_legit_admin());

-- Second lock besides RLS: no write grants.
revoke all on public.pro_orders, public.pro_access
  from anon, authenticated;
grant select on public.pro_orders, public.pro_access
  to authenticated;
grant all on public.pro_orders, public.pro_access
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

revoke execute on function public.apply_pro_payment(text, text, text) from public, anon, authenticated;
grant execute on function public.apply_pro_payment(text, text, text) to service_role;
