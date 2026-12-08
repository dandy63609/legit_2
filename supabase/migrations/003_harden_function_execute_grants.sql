-- Harden SECURITY DEFINER function execution grants (fixes Supabase security lints 0028/0029 for anon & trigger functions)

revoke execute on function public.handle_new_auth_user() from public, anon, authenticated;
revoke execute on function public.prevent_role_escalation() from public, anon, authenticated;
revoke execute on function public.get_admin_dashboard_stats() from public, anon;
grant execute on function public.get_admin_dashboard_stats() to authenticated;
revoke execute on function public.is_legit_admin() from public, anon;
grant execute on function public.is_legit_admin() to authenticated;
