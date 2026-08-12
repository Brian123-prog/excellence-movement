create type public.announcement_category as enum ('general', 'academic', 'event', 'urgent');
create type public.resource_type as enum ('pdf', 'doc', 'ppt', 'xls', 'image', 'archive', 'audio', 'video', 'other');
create type public.session_status as enum ('scheduled', 'completed', 'cancelled');
create type public.attendance_status as enum ('present', 'absent', 'excused');
create type public.cbt_question_type as enum ('multiple_choice', 'true_false', 'fill_blank');
