create schema if not exists extensions;

-- Supabase hosts pgcrypto in `extensions`; normalize local databases to the
-- same layout so schema-qualified cryptographic calls behave consistently.
do $$
declare current_schema text;
begin
  select namespace.nspname
    into current_schema
    from pg_extension extension
    join pg_namespace namespace on namespace.oid = extension.extnamespace
   where extension.extname = 'pgcrypto';

  if current_schema is distinct from 'extensions' then
    alter extension pgcrypto set schema extensions;
  end if;
end
$$;

create or replace function public.reserve_export_rows(
  p_row_count bigint,
  p_fingerprint text,
  p_format text,
  p_idempotency_key text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  cycle public.usage_cycles%rowtype;
  allowance bigint;
  existing public.export_reservations%rowtype;
  token text;
begin
  if uid is null then raise exception 'unauthenticated'; end if;

  select *
    into existing
    from public.export_reservations
   where user_id = uid
     and (
       idempotency_key = p_idempotency_key
       or (export_fingerprint = p_fingerprint and export_format = p_format)
     )
   limit 1;

  if found then
    return jsonb_build_object(
      'permit', existing.permit_token,
      'expiresAt', existing.permit_expires_at,
      'remaining', null,
      'reused', true
    );
  end if;

  select usage.*
    into cycle
    from public.usage_cycles usage
   where usage.user_id = uid and now() < usage.cycle_end
   order by usage.cycle_start desc
   limit 1
   for update;

  if not found then
    insert into public.usage_cycles(user_id, cycle_start, cycle_end)
    values (uid, now(), now() + interval '30 days')
    returning * into cycle;
  end if;

  select entitlements.export_rows
    into allowance
    from public.subscriptions subscription
    join public.plan_entitlements entitlements on entitlements.plan_code = subscription.plan_code
   where subscription.user_id = uid and subscription.status = 'active';

  if allowance is not null and cycle.exported_rows + p_row_count > allowance then
    raise exception 'allowance exceeded' using errcode = 'P0001';
  end if;

  token := encode(extensions.gen_random_bytes(32), 'hex');

  insert into public.export_reservations(
    user_id,
    usage_cycle_id,
    row_count,
    export_fingerprint,
    export_format,
    idempotency_key,
    permit_token,
    permit_expires_at
  ) values (
    uid,
    cycle.id,
    p_row_count,
    p_fingerprint,
    p_format,
    p_idempotency_key,
    token,
    now() + interval '10 minutes'
  );

  update public.usage_cycles
     set exported_rows = exported_rows + p_row_count
   where id = cycle.id;

  return jsonb_build_object(
    'permit', token,
    'expiresAt', now() + interval '10 minutes',
    'remaining', case when allowance is null then null else allowance - cycle.exported_rows - p_row_count end,
    'reused', false
  );
end
$$;

revoke execute on function public.reserve_export_rows(bigint, text, text, text) from public, anon;
grant execute on function public.reserve_export_rows(bigint, text, text, text) to authenticated, service_role;
