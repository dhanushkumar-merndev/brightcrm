alter table public.profiles
  add column if not exists ai_mapping_consent boolean not null default false,
  add column if not exists ai_mapping_consent_decided_at timestamptz,
  add column if not exists ai_mapping_consent_version smallint
    check (ai_mapping_consent_version is null or ai_mapping_consent_version = 1);

-- These tables are service-written and intentionally unreadable through the
-- public Data API. Explicit deny policies document the existing deny-by-default
-- behavior and keep database-advisor results unambiguous.
revoke all on table public.admin_audit_log from anon, authenticated;
revoke all on table public.product_events from anon, authenticated;

create policy "deny direct audit log access"
  on public.admin_audit_log
  as restrictive
  for all
  to anon, authenticated
  using (false)
  with check (false);

create policy "deny direct product event access"
  on public.product_events
  as restrictive
  for all
  to anon, authenticated
  using (false)
  with check (false);
