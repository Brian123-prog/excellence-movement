create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (conversation_id, profile_id)
);

create index conversation_participants_profile_idx on public.conversation_participants (profile_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);

create index messages_conversation_created_idx on public.messages (conversation_id, created_at);

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------

-- SECURITY DEFINER so a participant-check policy on conversations doesn't
-- have to read conversation_participants under its own (recursive) RLS.
create or replace function public.is_conversation_participant(conv_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = conv_id and profile_id = auth.uid()
  );
$$;
revoke all on function public.is_conversation_participant(uuid) from public;
grant execute on function public.is_conversation_participant(uuid) to authenticated;

alter table public.conversations enable row level security;

create policy "participants can view their conversations"
  on public.conversations for select
  using (public.is_conversation_participant(id));

-- No insert policy: conversations are only ever created through
-- create_direct_conversation() below, which enforces the student/tutor
-- pairing rule inside a single transaction. A client inserting rows
-- directly (bypassing that rule) is blocked by having no policy at all.

alter table public.conversation_participants enable row level security;

create policy "participants can view participant rows in their conversations"
  on public.conversation_participants for select
  using (public.is_conversation_participant(conversation_id));

create policy "a participant can update their own last_read_at"
  on public.conversation_participants for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- No insert/delete policy here either, for the same reason as above.

alter table public.messages enable row level security;

create policy "participants can view messages in their conversations"
  on public.messages for select
  using (public.is_conversation_participant(conversation_id));

create policy "participants can send messages in their conversations"
  on public.messages for insert
  with check (sender_id = auth.uid() and public.is_conversation_participant(conversation_id));

-- ---------------------------------------------------------------------
-- create_direct_conversation: the only way a conversation gets created.
-- Validates org membership, approval status, and the student/tutor
-- pairing rule (admins may message anyone) atomically, then either
-- returns an existing conversation between the two people or creates a
-- new one. Running this as one SECURITY DEFINER transaction means there
-- is never a partially-created (one-participant) conversation left
-- behind if a rule fails partway through.
-- ---------------------------------------------------------------------

create or replace function public.create_direct_conversation(other_profile_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  me_role public.user_role;
  me_org uuid;
  other_role public.user_role;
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

  select role, organization_id into me_role, me_org
  from public.profiles where id = me and status = 'approved';
  if me_role is null then
    raise exception 'only approved users can message';
  end if;

  select role, organization_id, status into other_role, other_org, other_status
  from public.profiles where id = other_profile_id;
  if other_role is null or other_status <> 'approved' or other_org <> me_org then
    raise exception 'recipient is not available to message';
  end if;

  if not (
    (me_role = 'student' and other_role = 'tutor')
    or (me_role = 'tutor' and other_role = 'student')
    or me_role = 'admin'
    or other_role = 'admin'
  ) then
    raise exception 'messaging is only allowed between students and tutors';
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

-- ---------------------------------------------------------------------
-- Realtime: new messages and read-receipt updates push to subscribed
-- clients without polling.
-- ---------------------------------------------------------------------

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversation_participants;
alter table public.conversation_participants replica identity full;
