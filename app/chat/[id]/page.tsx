import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getConversationThread } from "@/lib/queries/chat";
import { resolveWallpaperStyle } from "@/lib/wallpaper";
import { MessageThread } from "@/components/chat/message-thread";

export default async function ChatThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const { id } = await params;
  const [thread, wallpaper] = await Promise.all([
    getConversationThread(id, profile.id),
    resolveWallpaperStyle(profile.chat_wallpaper_type, profile.chat_wallpaper_value),
  ]);
  if (!thread) notFound();

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] max-w-2xl flex-col">
      <div className="border-border flex items-center gap-3 border-b pb-4">
        <Link
          href="/chat"
          className="text-muted-foreground hover:text-foreground lg:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
          {thread.otherFullName
            .split(" ")
            .map((p) => p[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-semibold">{thread.otherFullName}</p>
          <p className="text-muted-foreground text-xs capitalize">{thread.otherRole}</p>
        </div>
      </div>

      <MessageThread
        conversationId={id}
        currentProfileId={profile.id}
        initialMessages={thread.messages}
        wallpaperStyle={wallpaper}
      />
    </div>
  );
}
