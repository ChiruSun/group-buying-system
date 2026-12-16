create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create type public.member_role as enum ('member', 'admin');
create type public.member_status as enum ('active', 'suspended');
create type public.campaign_status as enum ('draft', 'open', 'closed', 'awaiting_arrival', 'fulfilling', 'completed', 'cancelled');
create type public.arrival_status as enum ('pending', 'partial', 'ready', 'cancelled');
create type public.order_status as enum ('active', 'completed', 'cancelled');
create type public.payment_method as enum ('cash', 'bank_transfer', 'other');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.member_profiles (
  user_id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check (length(trim(display_name)) between 1 and 120),
  role public.member_role not null default 'member',
  status public.member_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  created_by uuid not null references public.member_profiles(user_id) on delete restrict,
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  redeemed_by uuid unique references public.member_profiles(user_id) on delete restrict,
  created_at timestamptz not null default now(),
  check ((redeemed_at is null) = (redeemed_by is null))
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 200),
  description text not null default '',
  image_url text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 160),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, product_id)
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 200),
  product_name_snapshot text not null,
  status public.campaign_status not null default 'draft',
  deadline timestamptz not null,
  expected_arrival_at timestamptz,
  opened_at timestamptz,
  closed_at timestamptz,
  supplier_ordered_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, product_id)
);

create table public.campaign_variants (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null,
  product_id uuid not null,
  product_variant_id uuid not null,
  variant_name_snapshot text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity_limit integer not null check (quantity_limit > 0),
  arrived_quantity integer not null default 0 check (arrived_quantity >= 0),
  arrival_status public.arrival_status not null default 'pending',
  ready_at timestamptz,
  pickup_deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (campaign_id, product_id) references public.campaigns(id, product_id) on delete restrict,
  foreign key (product_variant_id, product_id) references public.product_variants(id, product_id) on delete restrict,
  unique (id, campaign_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.member_profiles(user_id) on delete restrict,
  product_id uuid not null,
  campaign_id uuid not null,
  campaign_variant_id uuid not null,
  product_name_snapshot text not null,
  variant_name_snapshot text not null,
  initial_quantity integer not null check (initial_quantity > 0),
  quantity integer not null check (quantity > 0),
  cancelled_quantity integer not null default 0 check (cancelled_quantity >= 0 and cancelled_quantity <= quantity),
  effective_quantity integer generated always as (quantity - cancelled_quantity) stored,
  unit_price integer not null check (unit_price >= 0),
  status public.order_status not null default 'active',
  cancelled_at timestamptz,
  cancel_reason text,
  pickup_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (campaign_id, product_id) references public.campaigns(id, product_id) on delete restrict,
  foreign key (campaign_variant_id, campaign_id, product_id) references public.campaign_variants(id, campaign_id, product_id) on delete restrict,
  unique (member_id, campaign_variant_id),
  check ((status = 'cancelled') = (effective_quantity = 0))
);

create table public.order_adjustments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  actor_id uuid not null references public.member_profiles(user_id) on delete restrict,
  before_quantity integer not null check (before_quantity >= 0),
  after_quantity integer not null check (after_quantity >= 0),
  reason text not null check (length(trim(reason)) > 0),
  created_at timestamptz not null default now()
);

create table public.arrival_records (
  id uuid primary key default gen_random_uuid(),
  campaign_variant_id uuid not null references public.campaign_variants(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  note text not null default '',
  received_by uuid not null references public.member_profiles(user_id) on delete restrict,
  received_at timestamptz not null default now()
);

create table public.pickups (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.member_profiles(user_id) on delete restrict,
  total_amount bigint not null check (total_amount >= 0),
  completed_by uuid not null references public.member_profiles(user_id) on delete restrict,
  completed_at timestamptz not null default now()
);

alter table public.orders
  add constraint orders_pickup_id_fkey foreign key (pickup_id) references public.pickups(id) on delete restrict;

create table public.pickup_items (
  pickup_id uuid not null references public.pickups(id) on delete restrict,
  order_id uuid not null unique references public.orders(id) on delete restrict,
  amount bigint not null check (amount >= 0),
  primary key (pickup_id, order_id)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  pickup_id uuid not null unique references public.pickups(id) on delete restrict,
  amount bigint not null check (amount >= 0),
  method public.payment_method not null,
  confirmed_by uuid not null references public.member_profiles(user_id) on delete restrict,
  paid_at timestamptz not null default now()
);

create index campaigns_product_status_idx on public.campaigns(product_id, status);
create index campaign_variants_campaign_idx on public.campaign_variants(campaign_id);
create index orders_member_status_idx on public.orders(member_id, status);
create index orders_variant_idx on public.orders(campaign_variant_id);
create index order_adjustments_order_created_idx on public.order_adjustments(order_id, created_at desc);
create index arrival_records_variant_received_idx on public.arrival_records(campaign_variant_id, received_at desc);
create index pickups_member_completed_idx on public.pickups(member_id, completed_at desc);

create trigger member_profiles_updated_at before update on public.member_profiles for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger campaigns_updated_at before update on public.campaigns for each row execute function public.set_updated_at();
create trigger campaign_variants_updated_at before update on public.campaign_variants for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

create or replace function public.guard_product_trade_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.name is distinct from old.name and exists (select 1 from public.campaigns where product_id = old.id) then
    raise exception 'product name is locked after campaign creation';
  end if;
  return new;
end;
$$;

create or replace function public.guard_product_variant_trade_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.name is distinct from old.name and exists (select 1 from public.campaign_variants where product_variant_id = old.id) then
    raise exception 'variant name is locked after campaign use';
  end if;
  return new;
end;
$$;

create or replace function public.guard_campaign_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.status <> 'draft' and (
    new.product_id is distinct from old.product_id or new.name is distinct from old.name or
    new.product_name_snapshot is distinct from old.product_name_snapshot or new.deadline is distinct from old.deadline
  ) then
    raise exception 'campaign trade fields are locked after opening';
  end if;
  if new.status is distinct from old.status and not (
    (old.status = 'draft' and new.status in ('open', 'cancelled')) or
    (old.status = 'open' and new.status = 'closed') or
    (old.status = 'closed' and new.status = 'awaiting_arrival') or
    (old.status = 'awaiting_arrival' and new.status = 'fulfilling') or
    (old.status = 'fulfilling' and new.status = 'completed')
  ) then
    raise exception 'invalid campaign status transition';
  end if;
  return new;
end;
$$;

create or replace function public.guard_campaign_variant_update()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_status public.campaign_status;
begin
  select status into v_status from public.campaigns where id = old.campaign_id;
  if v_status <> 'draft' and (
    new.product_variant_id is distinct from old.product_variant_id or
    new.variant_name_snapshot is distinct from old.variant_name_snapshot or
    new.unit_price is distinct from old.unit_price or new.quantity_limit is distinct from old.quantity_limit
  ) then
    raise exception 'campaign variant trade fields are locked after opening';
  end if;
  if (new.arrived_quantity is distinct from old.arrived_quantity or
      new.arrival_status is distinct from old.arrival_status or new.ready_at is distinct from old.ready_at or
      new.pickup_deadline is distinct from old.pickup_deadline) and
      current_setting('app.fulfillment_write', true) is distinct from 'on' then
    raise exception 'arrival and pickup fields must use fulfillment RPCs';
  end if;
  return new;
end;
$$;

create trigger products_trade_fields_guard before update on public.products for each row execute function public.guard_product_trade_fields();
create trigger product_variants_trade_fields_guard before update on public.product_variants for each row execute function public.guard_product_variant_trade_fields();
create trigger campaigns_update_guard before update on public.campaigns for each row execute function public.guard_campaign_update();
create trigger campaign_variants_update_guard before update on public.campaign_variants for each row execute function public.guard_campaign_variant_update();

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.guard_product_trade_fields() from public, anon, authenticated;
revoke all on function public.guard_product_variant_trade_fields() from public, anon, authenticated;
revoke all on function public.guard_campaign_update() from public, anon, authenticated;
revoke all on function public.guard_campaign_variant_update() from public, anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.member_profiles
    where user_id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.member_profiles
    where user_id = auth.uid() and status = 'active'
  );
$$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_active_member() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_active_member() to authenticated;

alter table public.member_profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_adjustments enable row level security;
alter table public.arrival_records enable row level security;
alter table public.pickups enable row level security;
alter table public.pickup_items enable row level security;
alter table public.payments enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.member_profiles, public.invitations, public.products, public.product_variants,
  public.campaigns, public.campaign_variants, public.orders, public.order_adjustments,
  public.arrival_records, public.pickups, public.pickup_items, public.payments to authenticated;
grant update on public.member_profiles to authenticated;
grant insert, update, delete on public.products, public.product_variants, public.campaigns, public.campaign_variants to authenticated;

create policy member_profiles_read_self_or_admin on public.member_profiles for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy member_profiles_admin_update on public.member_profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy invitations_admin_read on public.invitations for select to authenticated using (public.is_admin());
create policy invitations_admin_manage on public.invitations for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy products_read_active_or_admin on public.products for select to authenticated
  using (public.is_admin() or (is_active and public.is_active_member()));
create policy products_admin_manage on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy product_variants_read_active_or_admin on public.product_variants for select to authenticated
  using (public.is_admin() or (is_active and public.is_active_member() and exists (
    select 1 from public.products p where p.id = product_id and p.is_active
  )));
create policy product_variants_admin_manage on public.product_variants for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy campaigns_read_visible_or_admin on public.campaigns for select to authenticated
  using (public.is_admin() or (public.is_active_member() and status not in ('draft', 'cancelled')));
create policy campaigns_admin_manage on public.campaigns for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy campaign_variants_read_visible_or_admin on public.campaign_variants for select to authenticated
  using (public.is_admin() or (public.is_active_member() and exists (
    select 1 from public.campaigns c where c.id = campaign_id and c.status not in ('draft', 'cancelled')
  )));
create policy campaign_variants_admin_manage on public.campaign_variants for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy orders_read_owner_or_admin on public.orders for select to authenticated
  using ((member_id = auth.uid() and public.is_active_member()) or public.is_admin());
create policy order_adjustments_read_owner_or_admin on public.order_adjustments for select to authenticated
  using (public.is_admin() or (public.is_active_member() and exists (
    select 1 from public.orders o where o.id = order_id and o.member_id = auth.uid()
  )));
create policy arrival_records_read_related_or_admin on public.arrival_records for select to authenticated
  using (public.is_admin() or (public.is_active_member() and exists (
    select 1 from public.orders o where o.campaign_variant_id = campaign_variant_id and o.member_id = auth.uid()
  )));
create policy pickups_read_owner_or_admin on public.pickups for select to authenticated
  using ((member_id = auth.uid() and public.is_active_member()) or public.is_admin());
create policy pickup_items_read_owner_or_admin on public.pickup_items for select to authenticated
  using (public.is_admin() or (public.is_active_member() and exists (
    select 1 from public.pickups p where p.id = pickup_id and p.member_id = auth.uid()
  )));
create policy payments_read_owner_or_admin on public.payments for select to authenticated
  using (public.is_admin() or (public.is_active_member() and exists (
    select 1 from public.pickups p where p.id = pickup_id and p.member_id = auth.uid()
  )));
