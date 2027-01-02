-- One row for each message someone sends, and one for each call to the model.
--
-- A run is claimed before anything is charged or stored, so a request that arrives
-- twice is handled once. Nothing here holds what was said: `input_hash` only tells
-- whether a repeated id came with the same request.

create table public.runs (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Made by the browser, so it is unique only for one person.
  request_id uuid not null,
  input_hash text not null check (input_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'running' check (status in ('running', 'done', 'failed')),
  -- Grows when a stuck or failed run is taken again. An older attempt may no longer store.
  attempt integer not null default 1 check (attempt >= 1),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  -- The answer. Empty again if its conversation is deleted; the run still counts as done.
  message_id bigint references public.messages (id) on delete set null,
  primary key (user_id, request_id),
  check ((status = 'running') = (finished_at is null)),
  check (message_id is null or status = 'done')
);

create index runs_message_idx on public.runs (message_id);

create table public.model_calls (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  request_id uuid not null,
  run_attempt integer not null check (run_attempt >= 1),
  -- 1 is the first answer, 2 is the correction.
  call_number integer not null check (call_number >= 1),
  model text not null check (char_length(model) between 1 and 100),
  prompt_version text not null check (char_length(prompt_version) between 1 and 100),
  started_at timestamptz not null default now(),
  -- Empty means unknown, never zero: a call that was cut off may still have cost tokens.
  outcome text check (outcome in ('ok', 'invalid', 'rule_broken', 'error', 'timeout')),
  duration_ms integer check (duration_ms >= 0),
  input_tokens integer check (input_tokens >= 0),
  output_tokens integer check (output_tokens >= 0),
  unique (user_id, request_id, run_attempt, call_number),
  foreign key (user_id, request_id)
    references public.runs (user_id, request_id) on delete cascade
);

-- Access --------------------------------------------------------------------
-- People may read their own runs. Only the server writes them, and only the server
-- sees model calls. Rows leave with the account, so nobody needs to delete them.

alter table public.runs enable row level security;
alter table public.model_calls enable row level security;

revoke all on public.runs, public.model_calls from public, anon, authenticated, service_role;
grant select on public.runs to authenticated;
grant select, insert, update on public.runs, public.model_calls to service_role;

create policy "read own runs" on public.runs
  for select to authenticated using ((select auth.uid()) = user_id);
