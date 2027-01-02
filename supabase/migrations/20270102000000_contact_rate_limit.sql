-- Database-side anti-flood rate limiting for public contact_messages inserts.
-- Protects the public anon write path even if client-side localStorage cooldown is bypassed.

create or replace function public.enforce_contact_message_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_same_email integer;
  recent_global integer;
begin
  select count(*) into recent_same_email
  from public.contact_messages
  where lower(email) = lower(new.email)
    and created_at > now() - interval '10 minutes';

  if recent_same_email >= 3 then
    raise exception 'Rate limit exceeded for this sender. Please try again later.'
      using errcode = 'P0001';
  end if;

  select count(*) into recent_global
  from public.contact_messages
  where created_at > now() - interval '10 minutes';

  if recent_global >= 30 then
    raise exception 'Contact inbox is temporarily busy. Please try again later.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_contact_message_rate_limit() from public, anon, authenticated;

drop trigger if exists trg_contact_message_rate_limit on public.contact_messages;
create trigger trg_contact_message_rate_limit
before insert on public.contact_messages
for each row
execute function public.enforce_contact_message_rate_limit();
