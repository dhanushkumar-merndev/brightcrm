-- Explicitly authorized destructive reset for the existing Bright CRM schema.
-- This intentionally targets only named Bright CRM objects in public; auth and
-- unrelated schemas are not touched. CASCADE removes dependent Bright CRM functions.
drop table if exists public.admin_audit_log cascade;
drop table if exists public.product_events cascade;
drop table if exists public.retention_jobs cascade;
drop table if exists public.analytics_saved_views cascade;
drop table if exists public.analytics_duplicate_groups cascade;
drop table if exists public.analytics_rows cascade;
drop table if exists public.analytics_dataset_batches cascade;
drop table if exists public.analytics_datasets cascade;
drop table if exists public.payment_events cascade;
drop table if exists public.payment_orders cascade;
drop table if exists public.social_links cascade;
drop table if exists public.community_boost_claims cascade;
drop table if exists public.template_aliases cascade;
drop table if exists public.template_format_versions cascade;
drop table if exists public.template_columns cascade;
drop table if exists public.templates cascade;
drop table if exists public.export_reservations cascade;
drop table if exists public.usage_counters cascade;
drop table if exists public.usage_cycles cascade;
drop table if exists public.subscriptions cascade;
drop table if exists public.profiles cascade;
drop table if exists public.plan_entitlements cascade;
drop table if exists public.plan_catalog cascade;
