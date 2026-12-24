begin;
create extension if not exists pgtap with schema extensions;
select plan(29);

-- Only touches its own rows, so it passes on a database that is already in use.
-- Two people, each with a conversation, a reply and a saved look.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test', '{"adult_confirmed": true, "ai_terms_accepted": true}'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test', '{"adult_confirmed": true, "ai_terms_accepted": true}');

select is((select count(*) from public.profiles where user_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b')), 2::bigint, 'signing up creates a profile');
select throws_ok(
  $$insert into auth.users (id, email, raw_user_meta_data)
    values (gen_random_uuid(), 'c@example.test', '{"adult_confirmed": true}')$$,
  'P0001', null, 'no account without the AI confirmation');
select throws_ok(
  $$insert into auth.users (id, email) values (gen_random_uuid(), 'd@example.test')$$,
  'P0001', null, 'no account without any confirmation');

set local role service_role;
insert into public.conversations (id, user_id, title) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'A'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'B');
insert into public.messages (conversation_id, user_id, role, content, reply) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'stylist', 'A', '{}'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'stylist', 'B', '{}');
insert into public.saved_looks (user_id, message_id, title, look)
  select user_id, id, content, '{}' from public.messages where user_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b');
select throws_ok(
  $$insert into public.messages (conversation_id, user_id, role, content)
    values ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000a', 'user', 'x')$$,
  '23503', null, 'a message cannot join another person''s conversation');

-- Limits are atomic, and a site refusal does not cost the person a request.
-- The site allows three more requests than it has already served today.
select set_config('test.site_limit', (3 + coalesce((
  select requests from public.ai_usage_site
  where day = (now() at time zone 'Asia/Jerusalem')::date), 0))::text, true);
select is(public.consume_ai_quota('00000000-0000-0000-0000-00000000000a', 2, current_setting('test.site_limit')::int), 'ok', 'first request');
select is(public.consume_ai_quota('00000000-0000-0000-0000-00000000000a', 2, current_setting('test.site_limit')::int), 'ok', 'second request');
select is(public.consume_ai_quota('00000000-0000-0000-0000-00000000000a', 2, current_setting('test.site_limit')::int), 'user_limit', 'personal limit');
select is(public.consume_ai_quota('00000000-0000-0000-0000-00000000000b', 2, current_setting('test.site_limit')::int), 'ok', 'limits are per person');
select is(public.consume_ai_quota('00000000-0000-0000-0000-00000000000b', 2, current_setting('test.site_limit')::int), 'site_limit', 'site limit');
select is((select requests from public.ai_usage where user_id = '00000000-0000-0000-0000-00000000000b'), 1,
  'a site refusal is not charged');

-- Person A.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select results_eq('select user_id from public.profiles',
  $$values ('00000000-0000-0000-0000-00000000000a'::uuid)$$, 'A sees only their profile');
select results_eq('select title from public.conversations', $$values ('A')$$, 'A sees only their conversations');
select results_eq('select content from public.messages', $$values ('A')$$, 'A sees only their messages');
select results_eq('select title from public.saved_looks', $$values ('A')$$, 'A sees only their looks');

select lives_ok($$update public.profiles set avoid = 'wool'$$, 'A can edit preferences');
select throws_ok($$update public.profiles set adult_confirmed_at = now()$$, '42501', null, 'A cannot edit confirmations');
select throws_ok($$update public.profiles set user_id = gen_random_uuid()$$, '42501', null, 'A cannot reassign a profile');
select throws_ok(
  $$insert into public.messages (conversation_id, user_id, role, content, reply)
    values ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'stylist', 'forged', '{}')$$,
  '42501', null, 'A cannot forge a reply');
select throws_ok(
  $$insert into public.conversations (user_id, title) values ('00000000-0000-0000-0000-00000000000a', 'x')$$,
  '42501', null, 'A cannot write conversations directly');
select throws_ok(
  $$insert into public.saved_looks (user_id, title, look) values ('00000000-0000-0000-0000-00000000000a', 'x', '{}')$$,
  '42501', null, 'A cannot write saved looks directly');
select throws_ok('select * from public.ai_usage', '42501', null, 'A cannot read usage');
select throws_ok('update public.ai_usage set requests = 0', '42501', null, 'A cannot reset usage');
select throws_ok($$select public.consume_ai_quota('00000000-0000-0000-0000-00000000000b', 1, 1)$$,
  '42501', null, 'A cannot spend quota directly');

delete from public.conversations;
delete from public.saved_looks;
reset role;
select results_eq($$select title from public.conversations where user_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b')$$, $$values ('B')$$, 'A deleted only their conversations');
select results_eq($$select title from public.saved_looks where user_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b')$$, $$values ('B')$$, 'A deleted only their looks');
select is((select avoid from public.profiles where user_id = '00000000-0000-0000-0000-00000000000b'), '',
  'A''s edit did not touch B');

-- Signed out.
set local role anon;
select throws_ok('select * from public.profiles', '42501', null, 'visitors cannot read profiles');
select throws_ok('select * from public.saved_looks', '42501', null, 'visitors cannot read looks');
reset role;

delete from auth.users where id = '00000000-0000-0000-0000-00000000000b';
select is(
  (select count(*) from public.profiles where user_id = '00000000-0000-0000-0000-00000000000b')
  + (select count(*) from public.messages where user_id = '00000000-0000-0000-0000-00000000000b')
  + (select count(*) from public.saved_looks where user_id = '00000000-0000-0000-0000-00000000000b')
  + (select count(*) from public.ai_usage where user_id = '00000000-0000-0000-0000-00000000000b'),
  0::bigint, 'deleting an account deletes its data');

select * from finish();
rollback;
