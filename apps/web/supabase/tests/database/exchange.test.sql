begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000ea', 'ea@example.test', '{"adult_confirmed": true, "ai_terms_accepted": true}'),
  ('00000000-0000-0000-0000-0000000000eb', 'eb@example.test', '{"adult_confirmed": true, "ai_terms_accepted": true}');

set local role service_role;
select set_config('test.first', public.record_exchange(
  '00000000-0000-0000-0000-0000000000ea', null, 'חתונה', 'לוק', '{"type": "look"}', 2)::text, true);
select ok((current_setting('test.first')::jsonb ->> 'conversation_id') is not null, 'the first request opens a conversation');
select results_eq(
  $$select role, content from public.messages
    where user_id = '00000000-0000-0000-0000-0000000000ea' order by id$$,
  $$values ('user', 'חתונה'), ('stylist', 'לוק')$$, 'request and answer are stored in order');
select is((select id from public.messages where user_id = '00000000-0000-0000-0000-0000000000ea' and role = 'stylist'),
  (current_setting('test.first')::jsonb ->> 'message_id')::bigint, 'returns the answer''s id');

select is(public.record_exchange('00000000-0000-0000-0000-0000000000eb',
  (current_setting('test.first')::jsonb ->> 'conversation_id')::uuid, 'x', 'y', '{}', 9) ->> 'error',
  'not_found', 'B cannot write into A''s conversation');
select is((select count(*) from public.ai_usage where user_id = '00000000-0000-0000-0000-0000000000eb'), 0::bigint,
  'a refused write is not counted');

select is(public.record_exchange('00000000-0000-0000-0000-0000000000ea',
  (current_setting('test.first')::jsonb ->> 'conversation_id')::uuid, 'נעליים', 'לוק', '{}', 2) ->> 'conversation_id',
  current_setting('test.first')::jsonb ->> 'conversation_id', 'a follow-up stays in the conversation');
select is(public.record_exchange('00000000-0000-0000-0000-0000000000ea', null, 'x', 'y', '{}', 2) ->> 'error',
  'daily_limit', 'storage is limited per day');
select is((select count(*) from public.conversations where user_id = '00000000-0000-0000-0000-0000000000ea'), 1::bigint,
  'nothing is stored past the limit');
select is((select requests from public.ai_usage where user_id = '00000000-0000-0000-0000-0000000000ea'), 0,
  'storing does not spend the AI allowance');
select throws_ok(
  $$select public.record_exchange('00000000-0000-0000-0000-0000000000eb', null, 'x', '', '{}', 9)$$,
  '23514', null, 'an empty answer is refused');
select is((select count(*) from public.conversations where user_id = '00000000-0000-0000-0000-0000000000eb'), 0::bigint,
  'a failed exchange leaves nothing behind');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000ea", "role": "authenticated"}';
select throws_ok(
  $$select public.record_exchange('00000000-0000-0000-0000-0000000000ea', null, 'x', 'y', '{}', 9)$$,
  '42501', null, 'people cannot store exchanges themselves');

select * from finish();
rollback;
