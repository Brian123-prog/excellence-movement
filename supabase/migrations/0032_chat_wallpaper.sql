-- Chat wallpaper is personal to the viewer (spec section 46): it's a
-- profiles column, not anything attached to a conversation, so one
-- student choosing a wallpaper never affects what anyone else sees.

create type public.chat_wallpaper_type as enum ('default', 'builtin', 'custom');

alter table public.profiles
  add column chat_wallpaper_type public.chat_wallpaper_type not null default 'default',
  add column chat_wallpaper_value text;
  -- value's meaning depends on type: null for 'default', a built-in id
  -- (see lib/chat-wallpapers.ts) for 'builtin', or the storage.objects
  -- path under the wallpapers bucket for 'custom'.

-- Private bucket — wallpapers are never public. Each user's file lives
-- under wallpapers/<uid>/..., exactly mirroring the existing submissions
-- bucket's path convention (0022), so the RLS policy below can reuse the
-- same storage.foldername() ownership check already proven there.
--
-- file_size_limit and allowed_mime_types are enforced by Storage itself
-- server-side — client-side validation alone isn't a security boundary,
-- per the app's own security principles.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wallpapers',
  'wallpapers',
  false,
  5242880, -- 5MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "users manage their own wallpaper files"
  on storage.objects for all
  using (bucket_id = 'wallpapers' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'wallpapers' and (storage.foldername(name))[1] = auth.uid()::text);
