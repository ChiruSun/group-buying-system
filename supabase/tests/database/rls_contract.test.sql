begin;

select plan(22);

select has_table('public', 'member_profiles', 'profiles exist');
select has_table('public', 'invitations', 'invitations exist');
select has_table('public', 'products', 'products exist');
select has_table('public', 'product_variants', 'product variants exist');
select has_table('public', 'campaigns', 'campaigns exist');
select has_table('public', 'campaign_variants', 'campaign variants exist');
select has_table('public', 'orders', 'orders exist');
select has_table('public', 'order_adjustments', 'order adjustments exist');
select has_table('public', 'arrival_records', 'arrival history exists');
select has_table('public', 'pickups', 'pickups exist');
select has_table('public', 'pickup_items', 'pickup items exist');
select has_table('public', 'payments', 'payments exist');

select ok(
  (select bool_and(c.relrowsecurity) from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r'
     and c.relname in ('member_profiles','invitations','products','product_variants','campaigns','campaign_variants','orders','order_adjustments','arrival_records','pickups','pickup_items','payments')),
  'RLS is enabled on every application table'
);
select ok(not has_table_privilege('anon', 'public.orders', 'select'), 'anonymous users cannot read orders');
select ok(not has_table_privilege('authenticated', 'public.orders', 'insert'), 'orders can only be created through transactional RPC');
select ok(not has_table_privilege('authenticated', 'public.orders', 'update'), 'orders can only be changed through transactional RPC');
select ok(not has_table_privilege('authenticated', 'public.payments', 'insert'), 'payments can only be created through checkout RPC');
select ok(has_function_privilege('authenticated', 'public.place_order(uuid,integer)', 'execute'), 'authenticated users can call place_order');
select ok(not has_function_privilege('anon', 'public.place_order(uuid,integer)', 'execute'), 'anonymous users cannot call place_order');
select ok(has_function_privilege('authenticated', 'public.accept_invitation(text,text)', 'execute'), 'authenticated users can redeem invitations');
select ok(not has_function_privilege('anon', 'public.complete_pickup(uuid[],public.payment_method)', 'execute'), 'anonymous users cannot complete a pickup');
select ok(has_function_privilege('authenticated', 'public.complete_pickup(uuid[],public.payment_method)', 'execute'), 'authenticated role can call guarded checkout RPC');

select * from finish();
rollback;
