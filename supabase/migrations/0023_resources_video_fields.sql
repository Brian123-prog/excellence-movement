alter table public.resources
  add column thumbnail_url text,
  add column allow_download boolean not null default true;
