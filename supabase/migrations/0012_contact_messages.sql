create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

alter table public.contact_messages enable row level security;

-- Anyone (including anonymous visitors on the public landing page) can
-- submit a message. Nobody can read/list them except an admin.
create policy "anyone can submit a contact message"
  on public.contact_messages for insert
  with check (true);

create policy "admins can read contact messages in their org"
  on public.contact_messages for select
  using (public.is_admin() and organization_id = public.current_org());

create policy "admins can update contact messages in their org"
  on public.contact_messages for update
  using (public.is_admin() and organization_id = public.current_org())
  with check (public.is_admin() and organization_id = public.current_org());
