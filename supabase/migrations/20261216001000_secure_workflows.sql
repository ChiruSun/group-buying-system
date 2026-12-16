create or replace function public.create_invitation(p_expires_at timestamptz default now() + interval '7 days')
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_token text := encode(gen_random_bytes(32), 'hex');
begin
  if not public.is_admin() then raise exception 'admin access required' using errcode = '42501'; end if;
  if p_expires_at <= now() then raise exception 'expiry must be in the future'; end if;
  insert into public.invitations(token_hash, created_by, expires_at)
  values (encode(digest(v_token, 'sha256'), 'hex'), auth.uid(), p_expires_at);
  return v_token;
end;
$$;

create or replace function public.accept_invitation(p_token text, p_display_name text)
returns public.member_profiles
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid := auth.uid();
  v_invitation public.invitations%rowtype;
  v_profile public.member_profiles%rowtype;
begin
  if v_user_id is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if length(trim(coalesce(p_display_name, ''))) not between 1 and 120 then raise exception 'invalid display name'; end if;
  if exists (select 1 from public.member_profiles where user_id = v_user_id) then
    raise exception 'member profile already exists';
  end if;

  select * into v_invitation
  from public.invitations
  where token_hash = encode(digest(p_token, 'sha256'), 'hex')
  for update;
  if not found or v_invitation.redeemed_at is not null or v_invitation.expires_at <= now() then
    raise exception 'invitation is invalid, expired, or already used';
  end if;

  insert into public.member_profiles(user_id, display_name, role, status)
  values (v_user_id, trim(p_display_name), 'member', 'active')
  returning * into v_profile;
  update public.invitations set redeemed_at = now(), redeemed_by = v_user_id where id = v_invitation.id;
  return v_profile;
end;
$$;

create or replace function public.place_order(p_campaign_variant_id uuid, p_quantity integer)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.member_profiles%rowtype;
  v_variant public.campaign_variants%rowtype;
  v_campaign public.campaigns%rowtype;
  v_order public.orders%rowtype;
  v_total integer;
  v_before integer := 0;
  v_after integer;
  v_reason text := '會員訂購';
begin
  if v_user_id is null then raise exception 'authentication required' using errcode = '42501'; end if;
  select * into v_profile from public.member_profiles where user_id = v_user_id;
  if not found or v_profile.status <> 'active' then raise exception 'active member required' using errcode = '42501'; end if;
  if p_quantity is null or p_quantity <= 0 then raise exception 'quantity must be a positive integer'; end if;

  select * into v_variant from public.campaign_variants where id = p_campaign_variant_id for update;
  if not found then raise exception 'campaign variant not found'; end if;
  select * into v_campaign from public.campaigns where id = v_variant.campaign_id;
  if v_campaign.status <> 'open' or v_campaign.deadline <= now() then raise exception 'campaign is closed'; end if;

  select * into v_order from public.orders
  where member_id = v_user_id and campaign_variant_id = v_variant.id
  for update;
  if found then
    if v_order.status = 'completed' or v_order.pickup_id is not null then raise exception 'completed order cannot be changed'; end if;
    v_before := v_order.effective_quantity;
  end if;

  select coalesce(sum(effective_quantity), 0)::integer into v_total
  from public.orders where campaign_variant_id = v_variant.id;
  if v_total + p_quantity > v_variant.quantity_limit then raise exception 'quantity exceeds remaining capacity'; end if;
  v_after := v_before + p_quantity;

  if v_order.id is null then
    insert into public.orders(member_id, product_id, campaign_id, campaign_variant_id,
      product_name_snapshot, variant_name_snapshot, initial_quantity, quantity, unit_price, status)
    values (v_user_id, v_variant.product_id, v_variant.campaign_id, v_variant.id,
      v_campaign.product_name_snapshot, v_variant.variant_name_snapshot, p_quantity, p_quantity,
      v_variant.unit_price, 'active')
    returning * into v_order;
  else
    update public.orders set quantity = quantity + p_quantity, status = 'active', cancelled_at = null, cancel_reason = null
    where id = v_order.id returning * into v_order;
  end if;

  insert into public.order_adjustments(order_id, actor_id, before_quantity, after_quantity, reason)
  values (v_order.id, v_user_id, v_before, v_after, v_reason);
  return v_order.id;
end;
$$;

create or replace function public.adjust_order(p_order_id uuid, p_after_quantity integer, p_reason text)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_admin boolean := public.is_admin();
  v_order public.orders%rowtype;
  v_variant public.campaign_variants%rowtype;
  v_campaign public.campaigns%rowtype;
  v_before integer;
  v_other_quantity integer;
  v_added integer;
  v_profile_status public.member_status;
  v_product_active boolean;
begin
  if v_user_id is null then raise exception 'authentication required' using errcode = '42501'; end if;
  select status into v_profile_status from public.member_profiles where user_id = v_user_id;
  if v_profile_status is distinct from 'active'::public.member_status then raise exception 'active member required' using errcode = '42501'; end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'order not found'; end if;
  if not v_admin and v_order.member_id <> v_user_id then raise exception 'order access denied' using errcode = '42501'; end if;
  if v_order.status = 'completed' or v_order.pickup_id is not null then raise exception 'completed order cannot be changed'; end if;
  if p_after_quantity is null or p_after_quantity < 0 then raise exception 'quantity must be a non-negative integer'; end if;
  if v_admin and length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'adjustment reason required'; end if;

  select * into v_variant from public.campaign_variants where id = v_order.campaign_variant_id for update;
  select * into v_campaign from public.campaigns where id = v_order.campaign_id;
  select is_active into v_product_active from public.products where id = v_order.product_id;
  v_before := v_order.effective_quantity;
  if not v_admin and (v_campaign.status <> 'open' or v_campaign.deadline <= now()) then
    raise exception 'member changes are closed';
  end if;
  if v_admin and v_campaign.status not in ('open', 'closed', 'awaiting_arrival', 'fulfilling') then
    raise exception 'campaign does not allow order adjustment';
  end if;
  if v_admin and p_after_quantity > v_before and v_campaign.status in ('awaiting_arrival', 'fulfilling') then
    raise exception 'orders cannot be increased after supplier order';
  end if;
  if p_after_quantity = v_before then raise exception 'quantity is unchanged'; end if;

  v_added := greatest(p_after_quantity - v_before, 0);
  if v_added > 0 then
    if not v_product_active then raise exception 'inactive products cannot receive additional orders'; end if;
    select coalesce(sum(effective_quantity), 0)::integer into v_other_quantity
    from public.orders where campaign_variant_id = v_variant.id and id <> v_order.id;
    if v_other_quantity + p_after_quantity > v_variant.quantity_limit then raise exception 'quantity exceeds remaining capacity'; end if;
  end if;

  update public.orders set
    quantity = quantity + v_added,
    cancelled_quantity = cancelled_quantity + greatest(v_before - p_after_quantity, 0),
    status = case when p_after_quantity = 0 then 'cancelled'::public.order_status else 'active'::public.order_status end,
    cancelled_at = case when p_after_quantity = 0 then now() else null end,
    cancel_reason = case when p_after_quantity = 0 then trim(p_reason) else null end
  where id = v_order.id returning * into v_order;

  insert into public.order_adjustments(order_id, actor_id, before_quantity, after_quantity, reason)
  values (v_order.id, v_user_id, v_before, p_after_quantity,
    case when v_admin then trim(p_reason) when p_after_quantity = 0 then '會員取消' else '會員修改' end);
  return v_order;
end;
$$;

create or replace function public.record_arrival(p_campaign_variant_id uuid, p_quantity integer, p_note text default '')
returns public.campaign_variants
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant public.campaign_variants%rowtype;
  v_campaign public.campaigns%rowtype;
begin
  if not public.is_admin() then raise exception 'admin access required' using errcode = '42501'; end if;
  if p_quantity is null or p_quantity <= 0 then raise exception 'arrival quantity must be positive'; end if;
  select * into v_variant from public.campaign_variants where id = p_campaign_variant_id for update;
  if not found then raise exception 'campaign variant not found'; end if;
  select * into v_campaign from public.campaigns where id = v_variant.campaign_id;
  if v_campaign.status not in ('awaiting_arrival', 'fulfilling') or v_variant.arrival_status = 'cancelled' then
    raise exception 'campaign variant cannot receive arrivals';
  end if;
  perform set_config('app.fulfillment_write', 'on', true);
  insert into public.arrival_records(campaign_variant_id, quantity, note, received_by)
  values (v_variant.id, p_quantity, coalesce(trim(p_note), ''), auth.uid());
  update public.campaign_variants set arrived_quantity = arrived_quantity + p_quantity,
    arrival_status = case when arrival_status = 'ready' then 'ready'::public.arrival_status else 'partial'::public.arrival_status end
  where id = v_variant.id returning * into v_variant;
  return v_variant;
end;
$$;

create or replace function public.open_pickup(p_campaign_variant_id uuid, p_pickup_deadline timestamptz)
returns public.campaign_variants
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant public.campaign_variants%rowtype;
  v_campaign public.campaigns%rowtype;
  v_needed integer;
begin
  if not public.is_admin() then raise exception 'admin access required' using errcode = '42501'; end if;
  if p_pickup_deadline is null or p_pickup_deadline <= now() then raise exception 'pickup deadline must be in the future'; end if;
  select * into v_variant from public.campaign_variants where id = p_campaign_variant_id for update;
  if not found then raise exception 'campaign variant not found'; end if;
  select * into v_campaign from public.campaigns where id = v_variant.campaign_id;
  if v_campaign.status not in ('awaiting_arrival', 'fulfilling') then raise exception 'campaign cannot open pickup'; end if;
  select coalesce(sum(effective_quantity), 0)::integer into v_needed
  from public.orders where campaign_variant_id = v_variant.id;
  if v_needed <= 0 or v_variant.arrived_quantity < v_needed then raise exception 'arrival quantity is insufficient'; end if;
  perform set_config('app.fulfillment_write', 'on', true);
  update public.campaign_variants set arrival_status = 'ready', ready_at = now(), pickup_deadline = p_pickup_deadline
  where id = v_variant.id returning * into v_variant;
  update public.campaigns set status = 'fulfilling' where id = v_campaign.id;
  return v_variant;
end;
$$;

create or replace function public.complete_pickup(p_order_ids uuid[], p_method public.payment_method)
returns public.pickups
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member_id uuid;
  v_pickup public.pickups%rowtype;
  v_count integer;
  v_distinct_members integer;
  v_amount bigint;
begin
  if not public.is_admin() then raise exception 'admin access required' using errcode = '42501'; end if;
  if p_order_ids is null or cardinality(p_order_ids) = 0 or cardinality(p_order_ids) <> (select count(distinct x) from unnest(p_order_ids) as x) then
    raise exception 'select unique pickup orders';
  end if;

  perform 1 from public.orders where id = any(p_order_ids) order by id for update;
  select count(*), count(distinct o.member_id), (array_agg(distinct o.member_id))[1],
    coalesce(sum(o.effective_quantity::bigint * o.unit_price), 0)
  into v_count, v_distinct_members, v_member_id, v_amount
  from public.orders o
  join public.campaign_variants cv on cv.id = o.campaign_variant_id
  where o.id = any(p_order_ids) and o.status = 'active' and o.effective_quantity > 0
    and o.pickup_id is null and cv.arrival_status = 'ready';
  if v_count <> cardinality(p_order_ids) or v_distinct_members <> 1 then
    raise exception 'orders are not all eligible for one member pickup';
  end if;
  insert into public.pickups(member_id, total_amount, completed_by)
  values (v_member_id, v_amount, auth.uid()) returning * into v_pickup;
  insert into public.pickup_items(pickup_id, order_id, amount)
  select v_pickup.id, o.id, o.effective_quantity::bigint * o.unit_price
  from public.orders o where o.id = any(p_order_ids);
  insert into public.payments(pickup_id, amount, method, confirmed_by)
  values (v_pickup.id, v_amount, p_method, auth.uid());
  update public.orders set status = 'completed', pickup_id = v_pickup.id where id = any(p_order_ids);

  update public.campaigns c set status = 'completed', archived_at = now()
  where c.status = 'fulfilling'
    and exists (select 1 from public.campaign_variants cv where cv.campaign_id = c.id and cv.id in
      (select o.campaign_variant_id from public.orders o where o.id = any(p_order_ids)))
    and not exists (
      select 1 from public.orders o where o.campaign_id = c.id and o.status not in ('completed', 'cancelled')
    );
  return v_pickup;
end;
$$;

revoke all on function public.create_invitation(timestamptz) from public, anon;
revoke all on function public.accept_invitation(text, text) from public, anon;
revoke all on function public.place_order(uuid, integer) from public, anon;
revoke all on function public.adjust_order(uuid, integer, text) from public, anon;
revoke all on function public.record_arrival(uuid, integer, text) from public, anon;
revoke all on function public.open_pickup(uuid, timestamptz) from public, anon;
revoke all on function public.complete_pickup(uuid[], public.payment_method) from public, anon;
grant execute on function public.create_invitation(timestamptz) to authenticated;
grant execute on function public.accept_invitation(text, text) to authenticated;
grant execute on function public.place_order(uuid, integer) to authenticated;
grant execute on function public.adjust_order(uuid, integer, text) to authenticated;
grant execute on function public.record_arrival(uuid, integer, text) to authenticated;
grant execute on function public.open_pickup(uuid, timestamptz) to authenticated;
grant execute on function public.complete_pickup(uuid[], public.payment_method) to authenticated;
