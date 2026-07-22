-- Account setup is performed by initialize_bright_crm_user() after PKCE exchange.
-- This trigger belonged to the schema that preceded the Bright CRM reset and
-- references columns that no longer exist.
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_google_user();
