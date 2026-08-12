import type { UserRole } from "@/lib/supabase/database.types";

export interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface ConversationParticipantRow {
  conversation_id: string;
  profile_id: string;
  last_read_at: string | null;
}

export interface ConversationListItem {
  conversationId: string;
  otherProfileId: string;
  otherFullName: string;
  otherRole: UserRole;
  lastMessageBody: string | null;
  lastMessageAt: string | null;
  unread: boolean;
}

export interface RecipientOption {
  id: string;
  full_name: string;
  role: UserRole;
}
