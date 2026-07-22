-- PostgreSQL grants EXECUTE on new functions to PUBLIC by default. Remove that
-- implicit access first, then allow only the minimum role for each API RPC.
revoke execute on all functions in schema public from public, anon, authenticated;

-- These functions only read rows already protected by RLS, so elevated
-- execution rights are unnecessary.
alter function public.get_my_entitlements() security invoker;
alter function public.analytics_dataset_summary(uuid) security invoker;

-- Signed-in, user-scoped transactional operations. Each function derives the
-- owner from auth.uid() and enforces ownership or plan limits internally.
grant execute on function public.initialize_bright_crm_user() to authenticated;
grant execute on function public.get_my_entitlements() to authenticated;
grant execute on function public.reserve_export_rows(bigint, text, text, text) to authenticated;
grant execute on function public.claim_community_boost(text) to authenticated;
grant execute on function public.create_template(text, jsonb) to authenticated;
grant execute on function public.duplicate_template(uuid, text) to authenticated;
grant execute on function public.update_template_formatting(uuid, jsonb) to authenticated;
grant execute on function public.create_payment_order(text, text, text) to authenticated;
grant execute on function public.mark_payment_order_pending(uuid) to authenticated;
grant execute on function public.create_analytics_dataset(text, uuid, bigint, bigint, integer, text, boolean) to authenticated;
grant execute on function public.append_analytics_batch(uuid, integer, jsonb, text) to authenticated;
grant execute on function public.complete_analytics_dataset(uuid, text) to authenticated;
grant execute on function public.analytics_dataset_summary(uuid) to authenticated;
grant execute on function public.delete_analytics_dataset(uuid, text) to authenticated;
grant execute on function public.update_analytics_retention(uuid, integer) to authenticated;

-- Payment state changes only after the server verifies the provider webhook.
grant execute on function public.apply_payment_event(text, text, text, text) to service_role;

-- rls_auto_enable() is a database utility and intentionally receives no API
-- role grant. Its owning database role retains access.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from service_role';
  end if;
end
$$;

-- Make deny-by-default apply to functions created by future migrations. Every
-- exposed RPC must opt in with an explicit role grant.
alter default privileges for role postgres in schema public
  revoke execute on functions from public;
alter default privileges for role postgres in schema public
  revoke execute on functions from anon;
alter default privileges for role postgres in schema public
  revoke execute on functions from authenticated;
