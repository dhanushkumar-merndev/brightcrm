create extension if not exists pgcrypto;

create table public.plan_catalog (
  code text primary key check (code in ('free','community_boost','starter','business','analytics_custom')),
  display_name text not null,
  price_inr integer not null check (price_inr >= 0),
  duration_days integer not null default 30 check (duration_days > 0),
  annual_price_inr integer,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.plan_entitlements (
  plan_code text primary key references public.plan_catalog(code),
  export_rows bigint,
  custom_templates integer not null check (custom_templates >= 0),
  ai_mappings integer not null check (ai_mappings >= 0),
  ads text not null check (ads in ('standard','light','none')),
  analytics_storage boolean not null default false,
  max_analytics_rows bigint,
  updated_at timestamptz not null default now()
);
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan_code text not null references public.plan_catalog(code),
  status text not null check (status in ('active','past_due','cancelled','expired')) default 'active',
  period_start timestamptz not null default now(),
  period_end timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.usage_cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cycle_start timestamptz not null,
  cycle_end timestamptz not null,
  exported_rows bigint not null default 0 check (exported_rows >= 0),
  ai_mappings_used integer not null default 0 check (ai_mappings_used >= 0),
  created_at timestamptz not null default now(),
  unique(user_id, cycle_start)
);
create table public.export_reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_cycle_id uuid not null references public.usage_cycles(id) on delete restrict,
  row_count bigint not null check (row_count > 0),
  export_fingerprint text not null check (length(export_fingerprint) = 64),
  export_format text not null check (export_format in ('csv','xlsx')),
  idempotency_key text not null,
  permit_token text not null,
  permit_expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique(user_id, idempotency_key),
  unique(user_id, usage_cycle_id, export_fingerprint, export_format)
);
create table public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((is_default and user_id is null) or (not is_default and user_id is not null))
);
create table public.template_columns (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.templates(id) on delete cascade,
  key text not null check (key ~ '^[a-z][a-z0-9_]*$'),
  label text not null check (char_length(label) between 1 and 80),
  type text not null check (type in ('text','email','phone','number','integer','date','datetime','time','boolean')),
  required boolean not null default false,
  position integer not null check (position >= 0),
  formatting_codes text[] not null default '{}',
  dedupe_eligible boolean not null default false,
  unique(template_id, key), unique(template_id, position)
);
create table public.template_format_versions (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.templates(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  version integer not null,
  formatting_config jsonb not null,
  created_at timestamptz not null default now(),
  unique(template_id, version)
);
create table public.template_aliases (
  id uuid primary key default gen_random_uuid(),
  template_column_id uuid not null references public.template_columns(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  normalized_alias text not null check (char_length(normalized_alias) between 1 and 80),
  confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  unique(template_column_id, user_id, normalized_alias)
);

insert into public.templates(id,user_id,name,is_default,created_at) values
('00000000-0000-4000-8000-000000000001',null,'Bright CRM default',true,'2026-01-01T00:00:00Z');
insert into public.template_columns(id,template_id,key,label,type,required,position,formatting_codes,dedupe_eligible) values
('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000001','name','Customer name','text',true,0,array['h'],false),
('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000001','mobile','Mobile','phone',true,1,array['d','e'],true),
('00000000-0000-4000-8000-000000000013','00000000-0000-4000-8000-000000000001','email','Email','email',false,2,array['g'],true),
('00000000-0000-4000-8000-000000000014','00000000-0000-4000-8000-000000000001','created_at','Created date','date',false,3,array['p'],false),
('00000000-0000-4000-8000-000000000015','00000000-0000-4000-8000-000000000001','source','Source','text',false,4,array['h'],false),
('00000000-0000-4000-8000-000000000016','00000000-0000-4000-8000-000000000001','notes','Notes','text',false,5,array[]::text[],false);
create table public.community_boost_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  idempotency_key text not null,
  claimed_at timestamptz not null default now(),
  unique(user_id, idempotency_key)
);
create table public.social_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null,
  public_url text not null,
  created_at timestamptz not null default now(),
  unique(user_id, platform)
);
create table public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null references public.plan_catalog(code),
  provider text not null check (provider = 'paytm'),
  provider_order_id text not null unique,
  amount_inr integer not null check (amount_inr >= 0),
  duration_days integer not null check (duration_days > 0),
  idempotency_key text not null,
  status text not null check (status in ('created','pending','success','failed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, idempotency_key)
);
create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  payment_order_id uuid not null references public.payment_orders(id) on delete cascade,
  provider_transaction_id text,
  safe_status text not null,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);
create table public.analytics_datasets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid not null references public.templates(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 80),
  status text not null check (status in ('pending','active','failed')) default 'pending',
  expected_rows bigint not null check (expected_rows > 0 and expected_rows <= 2000000),
  expected_bytes bigint not null check (expected_bytes > 0),
  active_rows bigint not null default 0,
  active_bytes bigint not null default 0,
  estimated_overage_inr integer not null default 0,
  retention_days integer not null default 365 check (retention_days between 1 and 3650),
  explicit_consent_at timestamptz not null,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(user_id, idempotency_key)
);
create table public.analytics_dataset_batches (
  id uuid primary key default gen_random_uuid(),
  dataset_id uuid not null references public.analytics_datasets(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  batch_index integer not null check (batch_index >= 0),
  row_count integer not null check (row_count > 0),
  payload_bytes bigint not null check (payload_bytes >= 0),
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  unique(dataset_id, batch_index), unique(owner_id, idempotency_key)
);
create table public.analytics_rows (
  id uuid primary key default gen_random_uuid(),
  dataset_id uuid not null references public.analytics_datasets(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  row_number bigint not null,
  normalized_phone_hash text,
  normalized_email_hash text,
  dedupe_hash text,
  event_date timestamptz,
  source_text text,
  row_payload jsonb not null,
  payload_bytes integer not null check (payload_bytes >= 0),
  created_at timestamptz not null default now(),
  unique(dataset_id, row_number)
);
create table public.analytics_duplicate_groups (
  id uuid primary key default gen_random_uuid(), dataset_id uuid not null references public.analytics_datasets(id) on delete cascade, owner_id uuid not null references auth.users(id) on delete cascade, dedupe_hash text not null, row_count integer not null, created_at timestamptz not null default now(), unique(dataset_id, dedupe_hash)
);
create table public.analytics_saved_views (
  id uuid primary key default gen_random_uuid(), dataset_id uuid not null references public.analytics_datasets(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, name text not null, aggregate_config jsonb not null, created_at timestamptz not null default now()
);
create table public.retention_jobs (
  id uuid primary key default gen_random_uuid(), dataset_id uuid not null references public.analytics_datasets(id) on delete cascade, owner_id uuid not null references auth.users(id) on delete cascade, execute_after timestamptz not null, status text not null default 'scheduled', created_at timestamptz not null default now()
);
create table public.product_events (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null, event_name text not null, safe_metadata jsonb not null default '{}', created_at timestamptz not null default now(), check (not (safe_metadata ?| array['file_name','headers','row','email','phone','prompt']))
);
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id) on delete set null, action text not null, target_type text not null, target_id uuid, safe_metadata jsonb not null default '{}', created_at timestamptz not null default now()
);

create index usage_cycles_user_end_idx on public.usage_cycles(user_id, cycle_end desc);
create index analytics_rows_dataset_idx on public.analytics_rows(dataset_id, row_number);
create index analytics_rows_phone_hash_idx on public.analytics_rows(dataset_id, normalized_phone_hash) where normalized_phone_hash is not null;
create index analytics_rows_email_hash_idx on public.analytics_rows(dataset_id, normalized_email_hash) where normalized_email_hash is not null;
create index analytics_rows_event_date_idx on public.analytics_rows(dataset_id, event_date) where event_date is not null;

insert into public.plan_catalog(code,display_name,price_inr,annual_price_inr) values
('free','Free',0,null),('community_boost','Community Boost',0,null),('starter','Starter',99,990),('business','Business',499,4990),('analytics_custom','Analytics Custom',999,9990)
on conflict (code) do update set display_name=excluded.display_name, price_inr=excluded.price_inr, annual_price_inr=excluded.annual_price_inr;
insert into public.plan_entitlements(plan_code,export_rows,custom_templates,ai_mappings,ads,analytics_storage,max_analytics_rows) values
('free',100,1,10,'standard',false,null),('community_boost',1000,1,25,'standard',false,null),('starter',10000,10,100,'light',false,null),('business',1000000,50,500,'none',false,null),('analytics_custom',null,100,2000,'none',true,2000000)
on conflict (plan_code) do update set export_rows=excluded.export_rows,custom_templates=excluded.custom_templates,ai_mappings=excluded.ai_mappings,ads=excluded.ads,analytics_storage=excluded.analytics_storage,max_analytics_rows=excluded.max_analytics_rows,updated_at=now();

alter table public.plan_catalog enable row level security;
alter table public.plan_entitlements enable row level security;
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.usage_cycles enable row level security;
alter table public.export_reservations enable row level security;
alter table public.templates enable row level security;
alter table public.template_columns enable row level security;
alter table public.template_format_versions enable row level security;
alter table public.template_aliases enable row level security;
alter table public.community_boost_claims enable row level security;
alter table public.social_links enable row level security;
alter table public.payment_orders enable row level security;
alter table public.payment_events enable row level security;
alter table public.analytics_datasets enable row level security;
alter table public.analytics_dataset_batches enable row level security;
alter table public.analytics_rows enable row level security;
alter table public.analytics_duplicate_groups enable row level security;
alter table public.analytics_saved_views enable row level security;
alter table public.retention_jobs enable row level security;
alter table public.product_events enable row level security;
alter table public.admin_audit_log enable row level security;

create policy "catalog readable" on public.plan_catalog for select using (active);
create policy "entitlements readable" on public.plan_entitlements for select using (true);
create policy "own profile" on public.profiles for select using (auth.uid() = id);
create policy "own subscription" on public.subscriptions for select using (auth.uid() = user_id);
create policy "own usage" on public.usage_cycles for select using (auth.uid() = user_id);
create policy "own reservations" on public.export_reservations for select using (auth.uid() = user_id);
create policy "own or default templates" on public.templates for select using (is_default or auth.uid() = user_id);
create policy "visible template columns" on public.template_columns for select using (exists(select 1 from public.templates t where t.id=template_id and (t.is_default or t.user_id=auth.uid())));
create policy "own format versions" on public.template_format_versions for select using (auth.uid() = user_id);
create policy "own aliases" on public.template_aliases for select using (user_id is null or auth.uid() = user_id);
create policy "own claims" on public.community_boost_claims for select using (auth.uid() = user_id);
create policy "own social links" on public.social_links for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own payment orders" on public.payment_orders for select using (auth.uid() = user_id);
create policy "own payment events" on public.payment_events for select using (exists(select 1 from public.payment_orders p where p.id=payment_order_id and p.user_id=auth.uid()));
create policy "own datasets" on public.analytics_datasets for select using (auth.uid() = user_id);
create policy "own batches" on public.analytics_dataset_batches for select using (auth.uid() = owner_id);
create policy "own analytics rows" on public.analytics_rows for select using (auth.uid() = owner_id);
create policy "own duplicate groups" on public.analytics_duplicate_groups for select using (auth.uid() = owner_id);
create policy "own saved views" on public.analytics_saved_views for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own retention jobs" on public.retention_jobs for select using (auth.uid() = owner_id);

create or replace function public.initialize_bright_crm_user() returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid := auth.uid(); affected integer; new_user boolean;
begin
  if uid is null then raise exception 'unauthenticated'; end if;
  insert into profiles(id,display_name) values(uid,coalesce(auth.jwt()->'user_metadata'->>'full_name','Account')) on conflict do nothing;
  get diagnostics affected = row_count;
  new_user := affected > 0;
  insert into subscriptions(user_id,plan_code) values(uid,'free') on conflict(user_id) do nothing;
  insert into usage_cycles(user_id,cycle_start,cycle_end) values(uid,date_trunc('second',now()),date_trunc('second',now())+interval '30 days') on conflict do nothing;
  return jsonb_build_object('is_new',new_user);
end $$;

create or replace function public.get_my_entitlements() returns jsonb language sql stable security definer set search_path=public as $$
  select jsonb_build_object('planCode',s.plan_code,'planName',p.display_name,'exportRows',e.export_rows,'customTemplates',e.custom_templates,'aiMappings',e.ai_mappings,'ads',e.ads,'analyticsStorage',e.analytics_storage,'usedRows',coalesce(u.exported_rows,0),'aiMappingsUsed',coalesce(u.ai_mappings_used,0),'cycleEnd',u.cycle_end)
  from subscriptions s join plan_catalog p on p.code=s.plan_code join plan_entitlements e on e.plan_code=s.plan_code left join lateral (select * from usage_cycles where user_id=auth.uid() order by cycle_start desc limit 1) u on true where s.user_id=auth.uid();
$$;

create or replace function public.reserve_export_rows(p_row_count bigint,p_fingerprint text,p_format text,p_idempotency_key text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); cycle usage_cycles%rowtype; allowance bigint; existing export_reservations%rowtype; token text;
begin
  if uid is null then raise exception 'unauthenticated'; end if;
  select * into existing from export_reservations where user_id=uid and (idempotency_key=p_idempotency_key or (export_fingerprint=p_fingerprint and export_format=p_format)) limit 1;
  if found then return jsonb_build_object('permit',existing.permit_token,'expiresAt',existing.permit_expires_at,'remaining',null,'reused',true); end if;
  select u.* into cycle from usage_cycles u where u.user_id=uid and now()<u.cycle_end order by u.cycle_start desc limit 1 for update;
  if not found then insert into usage_cycles(user_id,cycle_start,cycle_end) values(uid,now(),now()+interval '30 days') returning * into cycle; end if;
  select e.export_rows into allowance from subscriptions s join plan_entitlements e on e.plan_code=s.plan_code where s.user_id=uid and s.status='active';
  if allowance is not null and cycle.exported_rows+p_row_count>allowance then raise exception 'allowance exceeded' using errcode='P0001'; end if;
  token:=encode(gen_random_bytes(32),'hex');
  insert into export_reservations(user_id,usage_cycle_id,row_count,export_fingerprint,export_format,idempotency_key,permit_token,permit_expires_at) values(uid,cycle.id,p_row_count,p_fingerprint,p_format,p_idempotency_key,token,now()+interval '10 minutes');
  update usage_cycles set exported_rows=exported_rows+p_row_count where id=cycle.id;
  return jsonb_build_object('permit',token,'expiresAt',now()+interval '10 minutes','remaining',case when allowance is null then null else allowance-cycle.exported_rows-p_row_count end,'reused',false);
end $$;

create or replace function public.claim_community_boost(p_idempotency_key text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'unauthenticated'; end if;
 insert into community_boost_claims(user_id,idempotency_key) values(uid,p_idempotency_key) on conflict(user_id) do nothing;
 update subscriptions set plan_code='community_boost',updated_at=now() where user_id=uid and plan_code='free';
 return jsonb_build_object('active',exists(select 1 from community_boost_claims where user_id=uid));
end $$;

create or replace function public.create_template(p_name text,p_columns jsonb) returns uuid language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); template_id uuid:=gen_random_uuid(); quota integer; item jsonb;
begin
 select e.custom_templates into quota from subscriptions s join plan_entitlements e on e.plan_code=s.plan_code where s.user_id=uid;
 if (select count(*) from templates where user_id=uid)>=quota then raise exception 'template quota exceeded' using errcode='P0001'; end if;
 insert into templates(id,user_id,name) values(template_id,uid,p_name);
 for item in select * from jsonb_array_elements(p_columns) loop
  insert into template_columns(template_id,key,label,type,required,position,formatting_codes,dedupe_eligible) values(template_id,item->>'key',item->>'label',item->>'type',(item->>'required')::boolean,(item->>'position')::integer,array(select jsonb_array_elements_text(item->'formattingCodes')),(item->>'dedupeEligible')::boolean);
 end loop;
 return template_id;
end $$;

create or replace function public.duplicate_template(p_template_id uuid,p_name text) returns uuid language plpgsql security definer set search_path=public as $$
declare target uuid:=gen_random_uuid(); owner uuid;
begin
 select user_id into owner from templates where id=p_template_id and (is_default or user_id=auth.uid()); if not found then raise exception 'not found'; end if;
 perform create_template(p_name,(select jsonb_agg(jsonb_build_object('key',key,'label',label,'type',type,'required',required,'position',position,'formattingCodes',formatting_codes,'dedupeEligible',dedupe_eligible)) from template_columns where template_id=p_template_id));
 select id into target from templates where user_id=auth.uid() and name=p_name order by created_at desc limit 1; return target;
end $$;

create or replace function public.update_template_formatting(p_template_id uuid,p_patch jsonb) returns uuid language plpgsql security definer set search_path=public as $$
declare item jsonb;
begin
 if not exists(select 1 from templates where id=p_template_id and user_id=auth.uid() and not is_default) then raise exception 'not found'; end if;
 if p_patch ? 'name' then update templates set name=p_patch->>'name',updated_at=now() where id=p_template_id; end if;
 for item in select * from jsonb_array_elements(p_patch->'columns') loop
   update template_columns set formatting_codes=array(select jsonb_array_elements_text(item->'formattingCodes')),dedupe_eligible=(item->>'dedupeEligible')::boolean where id=(item->>'id')::uuid and template_id=p_template_id;
   delete from template_aliases where template_column_id=(item->>'id')::uuid and user_id=auth.uid();
   insert into template_aliases(template_column_id,user_id,normalized_alias,confirmed) select (item->>'id')::uuid,auth.uid(),lower(trim(value)),true from jsonb_array_elements_text(item->'aliases');
 end loop;
 return p_template_id;
end $$;

create or replace function public.create_payment_order(p_plan_code text,p_provider_order_id text,p_idempotency_key text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); price integer; duration integer; existing payment_orders%rowtype; created_id uuid;
begin
 if uid is null then raise exception 'unauthenticated'; end if;
 select * into existing from payment_orders where user_id=uid and idempotency_key=p_idempotency_key;
 if found then return jsonb_build_object('id',existing.id,'providerOrderId',existing.provider_order_id,'amount',existing.amount_inr,'reused',true); end if;
 select price_inr,duration_days into price,duration from plan_catalog where code=p_plan_code and active and code not in ('free','community_boost');
 if not found then raise exception 'unknown plan'; end if;
 insert into payment_orders(user_id,plan_code,provider,provider_order_id,amount_inr,duration_days,idempotency_key,status) values(uid,p_plan_code,'paytm',p_provider_order_id,price,duration,p_idempotency_key,'created') returning id into created_id;
 return jsonb_build_object('id',created_id,'providerOrderId',p_provider_order_id,'amount',price,'reused',false);
end $$;

create or replace function public.mark_payment_order_pending(p_order_id uuid) returns boolean language plpgsql security definer set search_path=public as $$
begin update payment_orders set status='pending',updated_at=now() where id=p_order_id and user_id=auth.uid() and status='created'; return found; end $$;

create or replace function public.apply_payment_event(p_provider_order_id text,p_status text,p_provider_transaction_id text,p_idempotency_key text) returns boolean language plpgsql security definer set search_path=public as $$
declare payment payment_orders%rowtype; mapped text;
begin
 select * into payment from payment_orders where provider_order_id=p_provider_order_id for update; if not found then raise exception 'order not found'; end if;
 mapped:=case when p_status in ('TXN_SUCCESS','SUCCESS') then 'success' when p_status in ('TXN_FAILURE','FAILED') then 'failed' else 'pending' end;
 insert into payment_events(payment_order_id,provider_transaction_id,safe_status,idempotency_key) values(payment.id,p_provider_transaction_id,mapped,p_idempotency_key) on conflict(idempotency_key) do nothing;
 if not found then return true; end if;
 update payment_orders set status=mapped,updated_at=now() where id=payment.id;
 if mapped='success' then update subscriptions set plan_code=payment.plan_code,status='active',period_start=now(),period_end=now()+make_interval(days=>payment.duration_days),updated_at=now() where user_id=payment.user_id; end if;
 return true;
end $$;

create or replace function public.create_analytics_dataset(p_name text,p_template_id uuid,p_expected_rows bigint,p_expected_bytes bigint,p_estimated_overage_inr integer,p_idempotency_key text,p_explicit_consent boolean) returns uuid language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); dataset_id uuid;
begin
 if not p_explicit_consent or not exists(select 1 from subscriptions s join plan_entitlements e on e.plan_code=s.plan_code where s.user_id=uid and s.status='active' and e.analytics_storage) then raise exception 'analytics not allowed' using errcode='P0001'; end if;
 select id into dataset_id from analytics_datasets where user_id=uid and idempotency_key=p_idempotency_key; if found then return dataset_id; end if;
 insert into analytics_datasets(user_id,template_id,name,expected_rows,expected_bytes,estimated_overage_inr,explicit_consent_at,idempotency_key) values(uid,p_template_id,p_name,p_expected_rows,p_expected_bytes,p_estimated_overage_inr,now(),p_idempotency_key) returning id into dataset_id; return dataset_id;
end $$;

create or replace function public.append_analytics_batch(p_dataset_id uuid,p_batch_index integer,p_rows jsonb,p_idempotency_key text) returns uuid language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); batch_id uuid; item jsonb; bytes bigint:=0;
begin
 if not exists(select 1 from analytics_datasets where id=p_dataset_id and user_id=uid and status='pending' for update) then raise exception 'dataset unavailable'; end if;
 select id into batch_id from analytics_dataset_batches where owner_id=uid and idempotency_key=p_idempotency_key; if found then return batch_id; end if;
 select coalesce(sum((value->>'payloadBytes')::integer),0) into bytes from jsonb_array_elements(p_rows);
 insert into analytics_dataset_batches(dataset_id,owner_id,batch_index,row_count,payload_bytes,idempotency_key) values(p_dataset_id,uid,p_batch_index,jsonb_array_length(p_rows),bytes,p_idempotency_key) returning id into batch_id;
 for item in select * from jsonb_array_elements(p_rows) loop insert into analytics_rows(dataset_id,owner_id,row_number,normalized_phone_hash,normalized_email_hash,dedupe_hash,event_date,source_text,row_payload,payload_bytes) values(p_dataset_id,uid,(item->>'rowNumber')::bigint,item->>'normalizedPhoneHash',item->>'normalizedEmailHash',item->>'dedupeHash',(item->>'eventDate')::timestamptz,item->>'sourceText',item->'rowPayload',(item->>'payloadBytes')::integer); end loop;
 return batch_id;
end $$;

create or replace function public.complete_analytics_dataset(p_dataset_id uuid,p_idempotency_key text) returns uuid language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); actual_rows bigint; actual_bytes bigint; expected bigint;
begin
 select expected_rows into expected from analytics_datasets where id=p_dataset_id and user_id=uid and status='pending' for update; if not found then return p_dataset_id; end if;
 select count(*),coalesce(sum(payload_bytes),0) into actual_rows,actual_bytes from analytics_rows where dataset_id=p_dataset_id and owner_id=uid;
 if actual_rows<>expected then raise exception 'row count mismatch' using errcode='P0001'; end if;
 update analytics_datasets set status='active',active_rows=actual_rows,active_bytes=actual_bytes,completed_at=now() where id=p_dataset_id;
 insert into analytics_duplicate_groups(dataset_id,owner_id,dedupe_hash,row_count) select p_dataset_id,uid,dedupe_hash,count(*) from analytics_rows where dataset_id=p_dataset_id and dedupe_hash is not null group by dedupe_hash having count(*)>1 on conflict do nothing;
 return p_dataset_id;
end $$;

create or replace function public.analytics_dataset_summary(p_dataset_id uuid) returns jsonb language sql stable security definer set search_path=public as $$ select jsonb_build_object('datasetId',d.id,'status',d.status,'activeRows',d.active_rows,'activeBytes',d.active_bytes,'duplicateGroups',(select count(*) from analytics_duplicate_groups g where g.dataset_id=d.id),'earliestEvent',(select min(event_date) from analytics_rows r where r.dataset_id=d.id),'latestEvent',(select max(event_date) from analytics_rows r where r.dataset_id=d.id)) from analytics_datasets d where d.id=p_dataset_id and d.user_id=auth.uid(); $$;
create or replace function public.delete_analytics_dataset(p_dataset_id uuid,p_idempotency_key text) returns boolean language plpgsql security definer set search_path=public as $$ begin delete from analytics_datasets where id=p_dataset_id and user_id=auth.uid(); return found; end $$;
create or replace function public.update_analytics_retention(p_dataset_id uuid,p_retention_days integer) returns jsonb language plpgsql security definer set search_path=public as $$ declare result jsonb; begin update analytics_datasets set retention_days=p_retention_days where id=p_dataset_id and user_id=auth.uid() returning jsonb_build_object('id',id,'retentionDays',retention_days) into strict result; return result; end $$;

revoke all on function public.initialize_bright_crm_user() from public;
revoke all on function public.reserve_export_rows(bigint,text,text,text) from public;
revoke all on function public.apply_payment_event(text,text,text,text) from public;
grant execute on function public.initialize_bright_crm_user() to authenticated;
grant execute on function public.get_my_entitlements() to authenticated;
grant execute on function public.reserve_export_rows(bigint,text,text,text) to authenticated;
grant execute on function public.claim_community_boost(text) to authenticated;
grant execute on function public.create_template(text,jsonb) to authenticated;
grant execute on function public.duplicate_template(uuid,text) to authenticated;
grant execute on function public.update_template_formatting(uuid,jsonb) to authenticated;
grant execute on function public.create_payment_order(text,text,text) to authenticated;
grant execute on function public.mark_payment_order_pending(uuid) to authenticated;
grant execute on function public.create_analytics_dataset(text,uuid,bigint,bigint,integer,text,boolean) to authenticated;
grant execute on function public.append_analytics_batch(uuid,integer,jsonb,text) to authenticated;
grant execute on function public.complete_analytics_dataset(uuid,text) to authenticated;
grant execute on function public.analytics_dataset_summary(uuid) to authenticated;
grant execute on function public.delete_analytics_dataset(uuid,text) to authenticated;
grant execute on function public.update_analytics_retention(uuid,integer) to authenticated;
grant execute on function public.apply_payment_event(text,text,text,text) to service_role;
