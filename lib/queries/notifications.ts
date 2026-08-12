import { createClient } from "@/lib/supabase/server";
import type { NotificationRow } from "@/lib/types/dashboard";

export async function getNotifications(profileId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(15)
    .returns<NotificationRow[]>();

  const notifications = data ?? [];
  const unreadCount = notifications.filter((n) => !n.read_at).length;
  return { notifications, unreadCount };
}
