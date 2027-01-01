begin;
create extension if not exists pgtap with schema extensions;
select plan(28);

-- Two people who happen to send the same request id.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000fa', 'fa@example.test', '{"adult_confirmed": true, "ai_terms_accepted": true}'),
  ('00000000-0000-0000-0000-0000000000fb', 'fb@example.test', '{"adult_confirmed": true, "ai_terms_accepted": true}');

set local role service_role;
select lives_ok(
  $$insert into public.runs (user_id, request_id, input_hash) values
    ('00000000-0000-0000-0000-0000000000fa', '20000000-0000-0000-0000-000000000001', repeat('a', 64)),
    ('00000000-0000-0000-0000-0000000000fb', '20000000-0000-0000-0000-000000000001', repeat('b', 64))$$,
  'the server records a run, and two people may use the same id');
select results_eq(
  $$select status, attempt, finished_at, message_id from public.runs
    where user_id = '00000000-0000-0000-0000-0000000000fa'$$,
  $$values ('running', 1, null::timestamptz, null::bigint)$$, 'a run starts as running, on its first attempt');
select throws_ok(
  $$insert into public.runs (user_id, request_id, input_hash)
    values ('00000000-0000-0000-0000-0000000000fa', '20000000-0000-0000-0000-000000000001', repeat('a', 64))$$,
  '23505', null, 'one person cannot have the same id twice');

-- States that make no sense are refused, whichever code writes them.
select throws_ok(
  $$insert into public.runs (user_id, request_id, input_hash)
    values ('00000000-0000-0000-0000-0000000000fa', gen_random_uuid(), 'חתונה בקיץ')$$,
  '23514', null, 'the request itself cannot be stored in place of its hash');
select throws_ok(
  $$update public.runs set status = 'done' where user_id = '00000000-0000-0000-0000-0000000000fa'$$,
  '23514', null, 'a finished run says when it finished');
select throws_ok(
  $$update public.runs set finished_at = now() where user_id = '00000000-0000-0000-0000-0000000000fa'$$,
  '23514', null, 'a running run has no finish time');

-- A finishes with an answer.
select set_config('test.exchange', public.record_exchange(
  '00000000-0000-0000-0000-0000000000fa', null, 'חתונה', 'לוק', '{"type": "look"}', 9)::text, true);
select throws_ok(
  $$update public.runs set message_id = (current_setting('test.exchange')::jsonb ->> 'message_id')::bigint
    where user_id = '00000000-0000-0000-0000-0000000000fa'$$,
  '23514', null, 'only a finished run has an answer');
select lives_ok(
  $$update public.runs set status = 'done', finished_at = now(),
      message_id = (current_setting('test.exchange')::jsonb ->> 'message_id')::bigint
    where user_id = '00000000-0000-0000-0000-0000000000fa'$$,
  'a run finishes with its answer');

-- Model calls.
select lives_ok(
  $$insert into public.model_calls
      (user_id, request_id, run_attempt, call_number, model, prompt_version, outcome, duration_ms, input_tokens, output_tokens)
    values
      ('00000000-0000-0000-0000-0000000000fa', '20000000-0000-0000-0000-000000000001', 1, 1, 'm', 'v1', 'rule_broken', 900, 3000, 700),
      ('00000000-0000-0000-0000-0000000000fa', '20000000-0000-0000-0000-000000000001', 1, 2, 'm', 'v1', 'timeout', 25000, null, null),
      ('00000000-0000-0000-0000-0000000000fb', '20000000-0000-0000-0000-000000000001', 1, 1, 'm', 'v1', null, null, null, null)$$,
  'the server records calls, and what is unknown stays empty');
select throws_ok(
  $$insert into public.model_calls (user_id, request_id, run_attempt, call_number, model, prompt_version)
    values ('00000000-0000-0000-0000-0000000000fa', '20000000-0000-0000-0000-000000000001', 1, 2, 'm', 'v1')$$,
  '23505', null, 'a call is recorded once');
select throws_ok(
  $$insert into public.model_calls (user_id, request_id, run_attempt, call_number, model, prompt_version)
    values ('00000000-0000-0000-0000-0000000000fa', gen_random_uuid(), 1, 1, 'm', 'v1')$$,
  '23503', null, 'a call belongs to a run');
select throws_ok(
  $$update public.model_calls set outcome = 'fine' where user_id = '00000000-0000-0000-0000-0000000000fa'$$,
  '23514', null, 'an outcome is one of the known ones');
select throws_ok('delete from public.runs', '42501', null, 'the server cannot erase runs');
select throws_ok('delete from public.model_calls', '42501', null, 'the server cannot erase calls');

-- Person A.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000fa", "role": "authenticated"}';
select results_eq('select user_id from public.runs',
  $$values ('00000000-0000-0000-0000-0000000000fa'::uuid)$$, 'A sees only their runs');
select throws_ok(
  $$insert into public.runs (user_id, request_id, input_hash)
    values ('00000000-0000-0000-0000-0000000000fa', gen_random_uuid(), repeat('a', 64))$$,
  '42501', null, 'A cannot write runs');
select throws_ok('update public.runs set attempt = 9', '42501', null, 'A cannot change runs');
select throws_ok('delete from public.runs', '42501', null, 'A cannot delete runs');
select throws_ok('select * from public.model_calls', '42501', null, 'A cannot read model calls');
select throws_ok(
  $$insert into public.model_calls (user_id, request_id, run_attempt, call_number, model, prompt_version)
    values ('00000000-0000-0000-0000-0000000000fa', '20000000-0000-0000-0000-000000000001', 1, 3, 'm', 'v1')$$,
  '42501', null, 'A cannot write model calls');

-- Deleting the conversation takes the answer, and not the fact that the run is done.
delete from public.conversations;
select results_eq('select status, message_id from public.runs', $$values ('done', null::bigint)$$,
  'a run outlives its conversation, without the answer');

-- Signed out.
set local role anon;
select throws_ok('select * from public.runs', '42501', null, 'visitors cannot read runs');
select throws_ok('select * from public.model_calls', '42501', null, 'visitors cannot read model calls');
reset role;

select is((select relrowsecurity from pg_class where oid = 'public.runs'::regclass), true,
  'runs has row level security');
select is((select relrowsecurity from pg_class where oid = 'public.model_calls'::regclass), true,
  'model_calls has row level security');

delete from auth.users where id = '00000000-0000-0000-0000-0000000000fa';
select is((select count(*) from public.runs where user_id = '00000000-0000-0000-0000-0000000000fa'), 0::bigint,
  'deleting an account deletes its runs');
select is((select count(*) from public.model_calls where user_id = '00000000-0000-0000-0000-0000000000fa'), 0::bigint,
  'deleting an account deletes its model calls');
select is((select count(*) from public.model_calls where user_id = '00000000-0000-0000-0000-0000000000fb'), 1::bigint,
  'and nobody else''s');

select * from finish();
rollback;
