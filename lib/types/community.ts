import type { UserRole } from "@/lib/supabase/database.types";

export interface CommunityPostRow {
  id: string;
  organization_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

export interface CommunityCommentRow {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

export interface CommunityLikeRow {
  post_id: string;
  profile_id: string;
}

export interface CommunityAuthor {
  id: string;
  full_name: string;
  role: UserRole;
}

export interface CommunityComment {
  id: string;
  content: string;
  createdAt: string;
  author: CommunityAuthor;
  canDelete: boolean;
}

export interface CommunityPost {
  id: string;
  content: string;
  createdAt: string;
  author: CommunityAuthor;
  likeCount: number;
  likedByMe: boolean;
  comments: CommunityComment[];
  canDelete: boolean;
}
