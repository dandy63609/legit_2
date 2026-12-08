-- Scope opportunities_select_public_or_admin to authenticated users and add dedicated anon policy
-- so anonymous reads never invoke SECURITY DEFINER helper public.is_legit_admin().

alter policy "opportunities_select_public_or_admin"
  on public.opportunities
  to authenticated;

create policy "opportunities_select_anon"
  on public.opportunities
  for select
  to anon
  using (is_archived = false);
