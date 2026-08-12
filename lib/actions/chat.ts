"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function startConversation(otherProfileId: string) {
  const supabase = await createClient();
  const { data: conversationId, error } = await supabase.rpc("create_direct_conversation", {
    other_profile_id: otherProfileId,
  });

  if (error || !conversationId) {
    redirect(`/chat/new?error=${encodeURIComponent(error?.message ?? "Could not start conversation.")}`);
  }

  redirect(`/chat/${conversationId}`);
}
