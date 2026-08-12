"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { MessageRow } from "@/lib/types/chat";

export function MessageThread({
  conversationId,
  currentProfileId,
  initialMessages,
  wallpaperStyle,
}: {
  conversationId: string;
  currentProfileId: string;
  initialMessages: MessageRow[];
  wallpaperStyle?: { backgroundImage?: string; backgroundSize?: string };
}) {
  const [messages, setMessages] = useState<MessageRow[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const incoming = payload.new as MessageRow;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  useEffect(() => {
    // Mark read on open and whenever a new message arrives while this
    // thread is on screen. Client-side (not a server action) so it never
    // has to call revalidatePath, which Next.js disallows mid-render.
    const supabase = createClient();
    void supabase
      .from("conversation_participants")
      .update({ last_read_at: new Date().toISOString() })
      .eq("conversation_id", conversationId)
      .eq("profile_id", currentProfileId);
  }, [conversationId, currentProfileId, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;

    setError(null);
    setDraft("");
    setIsSending(true);

    const supabase = createClient();
    const { error: sendError } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: currentProfileId,
      body,
    });

    if (sendError) {
      setError(sendError.message);
      setDraft(body);
    }
    setIsSending(false);
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div
        className="flex-1 space-y-3 overflow-y-auto rounded-xl py-4"
        style={wallpaperStyle}
      >
        {messages.length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">
            No messages yet — say hello.
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.sender_id === currentProfileId;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    mine ? "em-gradient-bg text-white" : "bg-muted text-foreground"
                  }`}
                >
                  {m.body}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="text-destructive text-xs">{error}</p>}

      <form onSubmit={handleSend} className="border-border flex items-center gap-2 border-t pt-4">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message…"
          className="border-border bg-card flex-1 rounded-lg border px-3 py-2.5 text-sm outline-none"
        />
        <Button type="submit" size="sm" disabled={isSending || !draft.trim()}>
          <Send size={14} />
        </Button>
      </form>
    </div>
  );
}
