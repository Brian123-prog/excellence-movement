// Row shapes for tables added in Step 4 (supabase/migrations/0013-0020).
// Used with Supabase's `.returns<T>()` on individual queries instead of
// growing the generic `Database` interface for every table — regenerate
// everything properly with `npm run db:types` once a real project exists.

export type AnnouncementCategory = "general" | "academic" | "event" | "urgent";
export type ResourceType = "pdf" | "doc" | "ppt" | "xls" | "image" | "archive" | "audio" | "video" | "other";
export type SessionStatus = "scheduled" | "completed" | "cancelled";
export type CbtQuestionType = "multiple_choice" | "true_false" | "fill_blank";

export interface Announcement {
  id: string;
  organization_id: string;
  author_id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  attachment_url: string | null;
  created_at: string;
}

export interface NotificationRow {
  id: string;
  profile_id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

export interface ResourceRow {
  id: string;
  organization_id: string;
  uploader_id: string;
  course_id: string | null;
  title: string;
  description: string | null;
  subject: string | null;
  file_type: ResourceType;
  file_url: string;
  file_size_bytes: number | null;
  tags: string[];
  download_count: number;
  view_count: number;
  created_at: string;
}

export interface TutorialSession {
  id: string;
  organization_id: string;
  tutor_id: string;
  course_id: string | null;
  department_id: string | null;
  level: string | null;
  title: string;
  location: string | null;
  meeting_link: string | null;
  starts_at: string;
  ends_at: string;
  status: SessionStatus;
}

export interface CbtRow {
  id: string;
  organization_id: string;
  tutor_id: string;
  course_id: string | null;
  title: string;
  description: string | null;
  duration_minutes: number;
  available_from: string;
  available_until: string | null;
}

export interface CbtAttemptRow {
  id: string;
  cbt_id: string;
  student_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  total_points: number | null;
}

export interface DailyQuizRow {
  id: string;
  organization_id: string;
  quiz_date: string;
  title: string;
}

export interface DailyQuizAttemptRow {
  id: string;
  quiz_id: string;
  student_id: string;
  score: number;
  submitted_at: string;
}

export interface LeaderboardRow {
  student_id: string;
  organization_id: string;
  full_name: string;
  avatar_url: string | null;
  total_points: number;
  weekly_points: number;
  monthly_points: number;
}

export interface AchievementRow {
  id: string;
  student_id: string;
  title: string;
  description: string | null;
  icon: string | null;
  awarded_at: string;
}
