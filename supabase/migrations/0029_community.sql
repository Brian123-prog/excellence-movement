create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index community_posts_org_created_idx on public.community_posts (organization_id, created_at desc);

create trigger community_posts_set_updated_at
  before update on public.community_posts
  for each row execute function public.set_updated_at();

create table public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  content text not null,
  created_at timestamptz not null default now()
);

create index community_comments_post_created_idx on public.community_comments (post_id, created_at);

create table public.community_likes (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, profile_id)
);

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------

alter table public.community_posts enable row level security;

create policy "approved users can view community posts in their org"
  on public.community_posts for select
  using (public.is_approved() and organization_id = public.current_org());

-- Per spec: students create posts; tutors/admins moderate (see delete
-- policy below) but don't author top-level posts themselves.
create policy "approved students can create posts"
  on public.community_posts for insert
  with check (
    organization_id = public.current_org()
    and author_id = auth.uid()
    and public.is_approved()
    and public.current_role() = 'student'
  );

create policy "authors can update their own posts"
  on public.community_posts for update
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy "authors, tutors, and admins can delete posts"
  on public.community_posts for delete
  using (
    author_id = auth.uid()
    or (
      public.is_approved()
      and public.current_role() in ('tutor', 'admin')
      and organization_id = public.current_org()
    )
  );

alter table public.community_comments enable row level security;

create policy "approved users can view comments on visible posts"
  on public.community_comments for select
  using (
    public.is_approved()
    and exists (
      select 1 from public.community_posts p
      where p.id = community_comments.post_id and p.organization_id = public.current_org()
    )
  );

-- Anyone approved (student, tutor, or admin) can comment — tutors/admins
-- replying to help is a feature, not just moderation.
create policy "approved users can comment on posts in their org"
  on public.community_comments for insert
  with check (
    author_id = auth.uid()
    and public.is_approved()
    and exists (
      select 1 from public.community_posts p
      where p.id = community_comments.post_id and p.organization_id = public.current_org()
    )
  );

create policy "authors, tutors, and admins can delete comments"
  on public.community_comments for delete
  using (
    author_id = auth.uid()
    or (
      public.is_approved()
      and public.current_role() in ('tutor', 'admin')
      and exists (
        select 1 from public.community_posts p
        where p.id = community_comments.post_id and p.organization_id = public.current_org()
      )
    )
  );

alter table public.community_likes enable row level security;

create policy "approved users can view likes on visible posts"
  on public.community_likes for select
  using (
    public.is_approved()
    and exists (
      select 1 from public.community_posts p
      where p.id = community_likes.post_id and p.organization_id = public.current_org()
    )
  );

create policy "a user can like a post in their org"
  on public.community_likes for insert
  with check (
    profile_id = auth.uid()
    and public.is_approved()
    and exists (
      select 1 from public.community_posts p
      where p.id = community_likes.post_id and p.organization_id = public.current_org()
    )
  );

create policy "a user can remove their own like"
  on public.community_likes for delete
  using (profile_id = auth.uid());
