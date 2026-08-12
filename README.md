# Excellence Movement

A production PWA for tutoring/education, built with Next.js (App Router),
TypeScript, Tailwind v4, shadcn/ui, and Supabase (Postgres, Auth SSR,
Storage, Realtime).

## Build roadmap (6 steps)

- [x] **Step 1 — Foundation**: project scaffold, config, design tokens
      (colors/type/motion), fonts, dark mode, logo component, PWA manifest,
      base layout, lint/format setup.
- [x] **Step 2 — Database & auth**: Supabase schema (`supabase/migrations`),
      RLS policies, three roles (student/tutor/admin) with a hard DB-level
      block on self-registering as admin + a 2-seat admin cap, pending-
      approval flow, SSR auth (register/login/logout as Server Actions),
      role- and status-aware middleware, functional (not yet fully styled)
      login/register/pending pages, admin approval action stubs.
- [x] **Step 3 — Landing page & auth UI**: full marketing landing page (nav,
      hero, about, features, tutors preview, testimonials, FAQ, contact form
      wired to the DB, footer), a dedicated Meet the Tutors page (reads real
      approved tutors, falls back to placeholders), and login/register/
      pending screens restyled into a branded two-column layout.
- [x] **Step 4 — Student experience**: full schema for announcements,
      notifications (auto-fanout on new announcements), resources/notes,
      tutorial sessions + attendance, CBT (questions/attempts/auto-grading
      via RPC so correct answers never reach the client), daily quiz (same
      RPC-grading pattern), points ledger + live leaderboard view,
      achievements — plus the real student dashboard (all 9 spec'd
      widgets), profile page (contact info, department/level, performance/
      attendance/downloads/achievements stats), resources browser,
      announcements list, full leaderboard (weekly/monthly/all-time +
      personal rank), calendar/agenda, and working CBT + daily-quiz
      taking flows.
- [x] **Step 5 — Tutor experience**: schema for assignments, CBE, and
      Supabase Storage buckets/policies (resources, submissions, avatars)
      — plus the tutor dashboard (stats, shortcuts, grading queue), real
      file upload for notes/videos, manage-resources, announcement
      composer, timetable CRUD, a CBT builder (dynamic questions, auto-
      graded), CBE creation + grading, assignment creation + grading, a
      student-performance table, and the matching student-side submission
      flows for assignments and CBE so both loops actually close.
- [ ] **Step 6 — Admin, chat, community, search, PWA polish**: admin
      dashboard (approvals/analytics/backup), realtime chat, community
      discussions, global search, service worker/offline/push.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in Supabase + VAPID values

# Push the schema (requires the Supabase CLI, linked to your project):
supabase db push
psql "$DATABASE_URL" -f supabase/seed/seed.sql   # or run it in the SQL editor

# Bootstrap the two admin accounts (see scripts/seed-admins.ts for the
# required env vars: ADMIN_ONE_EMAIL/PASSWORD/NAME, ADMIN_TWO_*):
npm run seed:admins

npm run dev
```

## Auth flow (Step 2)

- Registration (`/register`) only ever submits `role: student | tutor` —
  the `handle_new_user()` DB trigger hard-rejects `role: admin` even if a
  client tried to send it.
- Every new profile starts `status: pending`. Middleware routes
  pending/rejected/suspended users to `/pending` for anything outside the
  public marketing pages.
- The only way to become an admin is an existing admin promoting a profile
  (`role: admin`), which is capped at `organizations.max_admin_seats`
  (2, per spec) by a DB trigger — enforced no matter which client calls it.
- `/student`, `/tutor`, `/admin` are role-gated by middleware and currently
  render placeholder dashboards proving the auth/approval/role chain works
  end to end; the real dashboards land in Steps 4–6.

## Running in VS Code

1. Unzip the project and open the folder in VS Code (`File → Open Folder…`).
2. Install the Node.js LTS runtime (v20+) if you don't have it, then in
   VS Code's integrated terminal (`` Ctrl+` `` / `` Cmd+` ``):
   ```bash
   npm install
   ```
3. Copy the env template and fill in your Supabase project's values (find
   them in the Supabase dashboard under Project Settings → API):
   ```bash
   cp .env.example .env.local
   ```
4. Push the database schema to that Supabase project — easiest via the
   Supabase CLI (`npm i -g supabase`, then `supabase link` once, then
   `supabase db push`), or paste each file in `supabase/migrations/` in
   order into the Supabase SQL Editor. Then run `supabase/seed/seed.sql`
   the same way.
5. Bootstrap the two admin accounts:
   ```bash
   ADMIN_ONE_EMAIL=you@example.com ADMIN_ONE_PASSWORD=... ADMIN_ONE_NAME="..." \
   npm run seed:admins
   ```
6. Start the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.
7. Recommended VS Code extensions: **ESLint**, **Prettier - Code
   formatter**, **Tailwind CSS IntelliSense**. With those installed,
   format-on-save + Tailwind autocomplete both work out of the box against
   this repo's config (`.prettierrc.json`, `eslint.config.mjs`).

## Testing Step 4 before Step 5 exists

The student dashboard reads real tables (announcements, resources,
tutorial_sessions, cbts, daily_quizzes, etc.), but the tutor-side
create/upload UI for those doesn't land until Step 5. Until then, every
widget shows a graceful empty state — to see it populated, insert a row or
two directly via the Supabase SQL Editor, e.g.:

```sql
insert into public.announcements (organization_id, author_id, title, content, category)
select o.id, p.id, 'Welcome to Excellence Movement', 'Classes begin next week.', 'general'
from public.organizations o, public.profiles p
where p.role in ('tutor','admin') limit 1;
```

## Folder structure

```
app/                 Next.js App Router routes
  globals.css         Design tokens (Tailwind v4 @theme)
  layout.tsx           Root layout: fonts, theme, metadata, PWA
components/
  ui/                  shadcn/ui primitives (added as needed per step)
  layout/              Shell components: theme provider, nav, sidebar
  shared/              Cross-cutting components (Logo, etc.)
lib/
  supabase/            Client/server Supabase helpers + generated DB types
  utils/                Small pure helpers (cn, formatting)
  validations/          Zod schemas
  types/                 Shared TS types
hooks/                 Reusable client hooks
public/
  branding/logo.png     ← drop the real EXM logo file here (see DESIGN.md)
  icons/                 PWA icon set
DESIGN.md              Design rationale — palette, type, motion, signature
                        motif, accessibility baseline
```

## Notes for the next steps

- `NEXT_PUBLIC_SITE_URL`, Supabase URL/keys, and VAPID keys are read from
  env — see `.env.example`.
- `components.json` is pre-configured for the shadcn/ui CLI (`npx shadcn
  add <component>`), so Step 2+ can pull primitives (button, input, form,
  dialog, table, etc.) without re-deriving the theme mapping.
- The "future scalability" requirement (multi-org branding) is handled by
  keeping all brand values (name, colors, logo) as data — either env vars
  now or an `organizations` table from Step 2 onward — rather than
  hardcoded strings in components.
