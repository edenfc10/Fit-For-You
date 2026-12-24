-- Fit For You: accounts, stylist conversations, saved looks and AI usage limits.
--
-- Access model: signed-in people read their own rows and edit their own
-- preferences. Everything the stylist produces, and every usage counter, is
-- written by the server with the service role, so nobody can forge a reply or
-- reset their quota through the Data API. Signed-out visitors reach nothing.

create schema if not exists private;
revoke all on schema private from public;

-- Accounts ------------------------------------------------------------------

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  fit text not null default 'any' check (fit in ('women', 'men', 'any')),
  favorite_colors text not null default '' check (char_length(favorite_colors) <= 200),
  avoid text not null default '' check (char_length(avoid) <= 300),
  adult_confirmed_at timestamptz not null,
  ai_terms_accepted_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Runs as its owner because the auth service has no rights on public tables.
-- An account cannot exist without both confirmations, whichever client made it.
create function private.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'adult_confirmed', '') <> 'true'
    or coalesce(new.raw_user_meta_data ->> 'ai_terms_accepted', '') <> 'true'
  then
    raise exception 'sign-up requires the age and AI confirmations';
  end if;

  insert into public.profiles (user_id, adult_confirmed_at, ai_terms_accepted_at)
  values (new.id, now(), now());
  return new;
end;
$$;

revoke execute on function private.create_profile() from public, anon, authenticated, service_role;

create trigger create_profile_after_signup
after insert on auth.users
for each row execute function private.create_profile();

-- Conversations -------------------------------------------------------------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index conversations_user_recent_idx on public.conversations (user_id, updated_at desc);

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null,
  user_id uuid not null,
  role text not null check (role in ('user', 'stylist')),
  content text not null check (char_length(content) between 1 and 2000),
  reply jsonb,
  created_at timestamptz not null default now(),
  -- The pair keeps a message from landing in someone else's conversation.
  foreign key (conversation_id, user_id)
    references public.conversations (id, user_id) on delete cascade,
  check ((role = 'stylist') = (reply is not null))
);

create index messages_conversation_idx on public.messages (conversation_id, user_id, id);

create table public.saved_looks (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- A saved look outlives the conversation it came from.
  message_id bigint references public.messages (id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  look jsonb not null check (jsonb_typeof(look) = 'object'),
  created_at timestamptz not null default now(),
  unique (user_id, message_id)
);

create index saved_looks_user_recent_idx on public.saved_looks (user_id, created_at desc);
create index saved_looks_message_idx on public.saved_looks (message_id);

-- AI usage ------------------------------------------------------------------

create table public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  requests integer not null check (requests >= 0),
  primary key (user_id, day)
);

create table public.ai_usage_site (
  day date primary key,
  requests integer not null check (requests >= 0)
);

-- Takes one request from today's allowance, or says which limit was reached.
create function public.consume_ai_quota(p_user_id uuid, p_user_limit integer, p_site_limit integer)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Jerusalem')::date;
begin
  if p_user_limit < 1 then return 'user_limit'; end if;
  if p_site_limit < 1 then return 'site_limit'; end if;

  insert into public.ai_usage as usage (user_id, day, requests)
  values (p_user_id, today, 1)
  on conflict (user_id, day) do update
    set requests = usage.requests + 1
    where usage.requests < p_user_limit;
  if not found then return 'user_limit'; end if;

  insert into public.ai_usage_site as usage (day, requests)
  values (today, 1)
  on conflict (day) do update
    set requests = usage.requests + 1
    where usage.requests < p_site_limit;
  if not found then
    update public.ai_usage set requests = requests - 1
    where user_id = p_user_id and day = today;
    return 'site_limit';
  end if;

  return 'ok';
end;
$$;

-- Access --------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.saved_looks enable row level security;
alter table public.ai_usage enable row level security;
alter table public.ai_usage_site enable row level security;

revoke all on public.profiles, public.conversations, public.messages, public.saved_looks,
  public.ai_usage, public.ai_usage_site from public, anon, authenticated, service_role;
revoke execute on function public.consume_ai_quota(uuid, integer, integer)
  from public, anon, authenticated;

grant select on public.profiles, public.messages to authenticated;
grant update (fit, favorite_colors, avoid) on public.profiles to authenticated;
grant select, delete on public.conversations, public.saved_looks to authenticated;

grant select on public.profiles to service_role;
grant select, insert, update, delete on public.conversations, public.messages, public.saved_looks,
  public.ai_usage, public.ai_usage_site to service_role;
grant execute on function public.consume_ai_quota(uuid, integer, integer) to service_role;

create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "edit own preferences" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "read own conversations" on public.conversations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "delete own conversations" on public.conversations
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "read own messages" on public.messages
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "read own saved looks" on public.saved_looks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "delete own saved looks" on public.saved_looks
  for delete to authenticated using ((select auth.uid()) = user_id);
