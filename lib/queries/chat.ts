import { createClient } from "@/lib/supabase/server";
import type {
  ConversationListItem,
  ConversationParticipantRow,
  MessageRow,
  RecipientOption,
} from "@/lib/types/chat";
import type { UserRole } from "@/lib/supabase/database.types";

export async function getConversationList(profileId: string): Promise<ConversationListItem[]> {
  const supabase = await createClient();

  const { data: myRows } = await supabase
    .from("conversation_participants")
    .select("conversation_id, profile_id, last_read_at")
    .eq("profile_id", profileId)
    .returns<ConversationParticipantRow[]>();

  const conversationIds = (myRows ?? []).map((r) => r.conversation_id);
  if (conversationIds.length === 0) return [];

  const lastReadByConversation = new Map(
    (myRows ?? []).map((r) => [r.conversation_id, r.last_read_at]),
  );

  const [{ data: otherRows }, { data: messages }] = await Promise.all([
    supabase
      .from("conversation_participants")
      .select("conversation_id, profile_id, last_read_at")
      .in("conversation_id", conversationIds)
      .neq("profile_id", profileId)
      .returns<ConversationParticipantRow[]>(),
    supabase
      .from("messages")
      .select("id, conversation_id, sender_id, body, created_at")
      .in("conversation_id", conversationIds)
      .order("created_at", { ascending: false })
      .returns<MessageRow[]>(),
  ]);

  const otherProfileIds = Array.from(new Set((otherRows ?? []).map((r) => r.profile_id)));
  const { data: otherProfiles } = otherProfileIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, role")
        .in("id", otherProfileIds)
        .returns<{ id: string; full_name: string; role: UserRole }[]>()
    : { data: [] as { id: string; full_name: string; role: UserRole }[] };
  const otherProfileById = new Map((otherProfiles ?? []).map((p) => [p.id, p]));
  const otherByConversation = new Map((otherRows ?? []).map((r) => [r.conversation_id, r]));

  const lastMessageByConversation = new Map<string, MessageRow>();
  for (const m of messages ?? []) {
    if (!lastMessageByConversation.has(m.conversation_id)) {
      lastMessageByConversation.set(m.conversation_id, m);
    }
  }

  return conversationIds
    .map((id) => {
      const other = otherByConversation.get(id);
      const otherProfile = other ? otherProfileById.get(other.profile_id) : undefined;
      const lastMessage = lastMessageByConversation.get(id);
      const lastReadAt = lastReadByConversation.get(id);
      const unread = Boolean(
        lastMessage &&
          lastMessage.sender_id !== profileId &&
          (!lastReadAt || new Date(lastMessage.created_at) > new Date(lastReadAt)),
      );

      return {
        conversationId: id,
        otherProfileId: other?.profile_id ?? "",
        otherFullName: otherProfile?.full_name ?? "Unknown",
        otherRole: otherProfile?.role ?? "student",
        lastMessageBody: lastMessage?.body ?? null,
        lastMessageAt: lastMessage?.created_at ?? null,
        unread,
      };
    })
    .sort((a, b) => (b.lastMessageAt ?? "").localeCompare(a.lastMessageAt ?? ""));
}

export async function getConversationThread(
  conversationId: string,
  profileId: string,
): Promise<{ messages: MessageRow[]; otherFullName: string; otherRole: UserRole } | null> {
  const supabase = await createClient();

  const { data: participants } = await supabase
    .from("conversation_participants")
    .select("conversation_id, profile_id, last_read_at")
    .eq("conversation_id", conversationId)
    .returns<ConversationParticipantRow[]>();

  const isParticipant = (participants ?? []).some((p) => p.profile_id === profileId);
  if (!isParticipant) return null;

  const otherParticipant = (participants ?? []).find((p) => p.profile_id !== profileId);
  const { data: otherProfile } = otherParticipant
    ? await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", otherParticipant.profile_id)
        .single()
    : { data: null };

  const { data: messages } = await supabase
    .from("messages")
    .select("id, conversation_id, sender_id, body, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
    .returns<MessageRow[]>();

  return {
    messages: messages ?? [],
    otherFullName: otherProfile?.full_name ?? "Unknown",
    otherRole: (otherProfile?.role ?? "student") as UserRole,
  };
}

export async function getRecipientOptions(
  profileId: string,
  organizationId: string,
): Promise<RecipientOption[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("organization_id", organizationId)
    .eq("status", "approved")
    .neq("id", profileId)
    .order("full_name", { ascending: true })
    .returns<RecipientOption[]>();

  return data ?? [];
}
