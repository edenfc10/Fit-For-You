-- Stores one request and its answer together, so a conversation never holds half
-- of an exchange. Opens the conversation when p_conversation_id is null.
--
-- `requests` counts AI calls; `exchanges` counts everything stored, including the
-- fixed looks given after the AI allowance runs out, so storage stays bounded too.

alter table public.ai_usage
  add column exchanges integer not null default 0 check (exchanges >= 0);

create function public.record_exchange(
  p_user_id uuid,
  p_conversation_id uuid,
  p_request text,
  p_answer text,
  p_reply jsonb,
  p_daily_limit integer
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Jerusalem')::date;
  v_conversation_id uuid := p_conversation_id;
  v_message_id bigint;
begin
  if v_conversation_id is not null then
    update public.conversations set updated_at = now()
    where id = v_conversation_id and user_id = p_user_id;
    if not found then return jsonb_build_object('error', 'not_found'); end if;
  end if;

  if p_daily_limit < 1 then return jsonb_build_object('error', 'daily_limit'); end if;
  insert into public.ai_usage as usage (user_id, day, requests, exchanges)
  values (p_user_id, today, 0, 1)
  on conflict (user_id, day) do update
    set exchanges = usage.exchanges + 1
    where usage.exchanges < p_daily_limit;
  if not found then return jsonb_build_object('error', 'daily_limit'); end if;

  if v_conversation_id is null then
    insert into public.conversations (user_id, title)
    values (p_user_id, p_request)
    returning id into v_conversation_id;
  end if;

  insert into public.messages (conversation_id, user_id, role, content)
  values (v_conversation_id, p_user_id, 'user', p_request);
  insert into public.messages (conversation_id, user_id, role, content, reply)
  values (v_conversation_id, p_user_id, 'stylist', p_answer, p_reply)
  returning id into v_message_id;

  return jsonb_build_object('conversation_id', v_conversation_id, 'message_id', v_message_id);
end;
$$;

revoke execute on function public.record_exchange(uuid, uuid, text, text, jsonb, integer)
  from public, anon, authenticated;
grant execute on function public.record_exchange(uuid, uuid, text, text, jsonb, integer)
  to service_role;
