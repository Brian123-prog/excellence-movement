-- Public-read bucket for resources/notes/videos (access is still gated at
-- the app level by requiring an approved session to see the /resources
-- list and its file_url in the first place), and a private bucket for
-- assignment submissions (only the student, the grading tutor, and admins
-- should ever read those).
insert into storage.buckets (id, name, public)
values ('resources', 'resources', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- resources bucket: approved tutors/admins upload, anyone can read the
-- public URL (matches the public-read table policy on public.resources).
create policy "resources bucket is publicly readable"
  on storage.objects for select
  using (bucket_id = 'resources');

create policy "approved tutors and admins can upload to resources bucket"
  on storage.objects for insert
  with check (
    bucket_id = 'resources'
    and public.is_approved()
    and public.current_role() in ('tutor', 'admin')
  );

create policy "uploaders and admins can delete from resources bucket"
  on storage.objects for delete
  using (
    bucket_id = 'resources'
    and (owner = auth.uid() or public.is_admin())
  );

-- submissions bucket: a student can read/write only files under their own
-- uid-prefixed path (submissions/<student_id>/...); tutors/admins can read
-- everything (grading).
create policy "students manage files under their own submissions path"
  on storage.objects for all
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "tutors and admins can read submission files"
  on storage.objects for select
  using (bucket_id = 'submissions' and public.current_role() in ('tutor', 'admin'));

-- avatars bucket: a user manages only their own avatar file.
create policy "avatars bucket is publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "users manage their own avatar"
  on storage.objects for all
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
