import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, MessagesSquare } from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getConversationList } from "@/lib/queries/chat";
import { Button } from "@/components/ui/button";

export default async function ChatListPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const conversations = await getConversationList(profile.id);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Chat</h1>
        <Button asChild size="sm">
          <Link href="/chat/new">
            <Plus size={14} /> New message
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        {conversations.length === 0 ? (
          <div className="border-border bg-card flex flex-col items-center gap-2 rounded-xl border p-12 text-center shadow-sm">
            <MessagesSquare className="text-muted-foreground" size={28} />
            <p className="text-muted-foreground text-sm">No conversations yet.</p>
            <Button asChild size="sm" variant="outline" className="mt-2">
              <Link href="/chat/new">Start a conversation</Link>
            </Button>
          </div>
        ) : (
          conversations.map((c) => (
            <Link
              key={c.conversationId}
              href={`/chat/${c.conversationId}`}
              className="border-border bg-card hover:border-primary/40 flex items-center gap-3 rounded-xl border p-4 shadow-sm transition-colors"
            >
              <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                {c.otherFullName
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{c.otherFullName}</p>
                  <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium capitalize">
                    {c.otherRole}
                  </span>
                </div>
                <p
                  className={`mt-0.5 truncate text-xs ${c.unread ? "text-foreground font-medium" : "text-muted-foreground"}`}
                >
                  {c.lastMessageBody ?? "Say hello…"}
                </p>
              </div>
              {c.unread && <span className="bg-primary h-2 w-2 shrink-0 rounded-full" />}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
