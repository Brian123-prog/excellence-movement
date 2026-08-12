-- Core enums shared by auth/profile tables and, later, by content tables.
create type public.user_role as enum ('student', 'tutor', 'admin');

create type public.user_status as enum ('pending', 'approved', 'rejected', 'suspended');
