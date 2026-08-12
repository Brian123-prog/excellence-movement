insert into public.organizations (slug, name, primary_color, secondary_color, accent_color)
values ('excellence-movement', 'Excellence Movement', '#4F46E5', '#6366F1', '#7C3AED')
on conflict (slug) do nothing;

insert into public.departments (organization_id, name, code)
select id, d.name, d.code
from public.organizations o
cross join (
  values
    ('Sciences', 'SCI'),
    ('Arts', 'ART'),
    ('Commercial', 'COM')
) as d(name, code)
where o.slug = 'excellence-movement'
on conflict (organization_id, code) do nothing;

-- The two admin accounts are NOT created here — auth.users rows need
-- Supabase Auth (password hashing, email confirmation, etc.), not raw
-- SQL. Run `npm run seed:admins` after filling ADMIN_ONE_EMAIL /
-- ADMIN_TWO_EMAIL in .env.local — see scripts/seed-admins.ts.
