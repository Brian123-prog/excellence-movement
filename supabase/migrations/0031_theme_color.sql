-- Stage 1 of the personalization spec: accent/theme color, per-user,
-- persisted (not just localStorage). A fixed enum of curated options
-- rather than arbitrary user-chosen hex values — every option here has
-- been checked to keep white button/badge text readable (WCAG AA),
-- which an arbitrary color picker couldn't guarantee without extra
-- runtime contrast-correction logic. See spec section 54.

create type public.theme_color as enum (
  'indigo',
  'red',
  'green',
  'orange',
  'pink',
  'yellow',
  'teal',
  'purple'
);

alter table public.profiles
  add column theme_color public.theme_color not null default 'indigo';

-- Self-update is already covered by the existing "users can update their
-- own profile" policy (0010) — theme_color isn't one of the columns
-- prevent_self_privilege_escalation() blocks, so no RLS/trigger change
-- is needed here.
