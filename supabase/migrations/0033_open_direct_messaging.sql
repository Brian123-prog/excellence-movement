-- Product decision (confirmed explicitly, after the tradeoff was raised):
-- private messaging is no longer restricted to student<->tutor pairs.
-- Any two approved users in the same org can message each other --
-- student<->student included. This is the only thing that changes;
-- everything else about chat's security model is unaffected: a
-- conversation still only ever has exactly the two people who
-- consented to start it (via this same function), messages/participant
-- rows are still only visible to the two participants (0028's RLS is
-- untouched), and there is still no way to create a conversation except
-- through this function.

create or replace function public.create_direct_conversation(other_profile_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  me_org uuid;
  other_org uuid;
  other_status public.user_status;
  existing_conv uuid;
  new_conv uuid;
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  if me = other_profile_id then
    raise exception 'cannot start a conversation with yourself';
  end if;

  select organization_id into me_org
  from public.profiles where id = me and status = 'approved';
  if me_org is null then
    raise exception 'only approved users can message';
  end if;

  select organization_id, status into other_org, other_status
  from public.profiles where id = other_profile_id;
  if other_org is null or other_status <> 'approved' or other_org <> me_org then
    raise exception 'recipient is not available to message';
  end if;

  select cp1.conversation_id into existing_conv
  from public.conversation_participants cp1
  join public.conversation_participants cp2
    on cp1.conversation_id = cp2.conversation_id and cp2.profile_id = other_profile_id
  where cp1.profile_id = me
  limit 1;

  if existing_conv is not null then
    return existing_conv;
  end if;

  insert into public.conversations (organization_id) values (me_org) returning id into new_conv;
  insert into public.conversation_participants (conversation_id, profile_id)
    values (new_conv, me), (new_conv, other_profile_id);

  return new_conv;
end;
$$;

revoke all on function public.create_direct_conversation(uuid) from public;
grant execute on function public.create_direct_conversation(uuid) to authenticated;
