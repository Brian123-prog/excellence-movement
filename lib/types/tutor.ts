// Row shapes for tables added in Step 5 (supabase/migrations/0022-0025).
// See the note at the top of lib/types/dashboard.ts — same approach.

export type SubmissionStatus = "submitted" | "graded" | "late";
export type CbeSubmissionType = "essay" | "typed" | "image" | "document" | "programming";

export interface Assignment {
  id: string;
  organization_id: string;
  tutor_id: string;
  course_id: string | null;
  title: string;
  instructions: string;
  attachment_url: string | null;
  due_at: string;
  max_score: number;
  created_at: string;
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  file_url: string;
  note: string | null;
  status: SubmissionStatus;
  score: number | null;
  feedback: string | null;
  submitted_at: string;
}

export interface Cbe {
  id: string;
  organization_id: string;
  tutor_id: string;
  course_id: string | null;
  title: string;
  prompt: string;
  submission_type: CbeSubmissionType;
  duration_minutes: number;
  available_from: string;
  available_until: string | null;
  max_score: number;
}

export interface CbeSubmission {
  id: string;
  cbe_id: string;
  student_id: string;
  content: string | null;
  file_url: string | null;
  auto_submitted: boolean;
  score: number | null;
  feedback: string | null;
  started_at: string;
  submitted_at: string | null;
}
