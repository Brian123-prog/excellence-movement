"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function PostComposer({
  organizationId,
  authorId,
  onPosted,
}: {
  organizationId: string;
  authorId: string;
  onPosted: () => void;
}) {
  const [content, setContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    setError(null);
    setIsPosting(true);

    const supabase = createClient();
    const { error: postError } = await supabase.from("community_posts").insert({
      organization_id: organizationId,
      author_id: authorId,
      content: trimmed,
    });

    setIsPosting(false);
    if (postError) {
      setError(postError.message);
      return;
    }
    setContent("");
    onPosted();
  }

  return (
    <form onSubmit={handleSubmit} className="border-border bg-card rounded-xl border p-4 shadow-sm">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        placeholder="Share something with the community…"
        className="border-border bg-background w-full rounded-lg border px-3 py-2 text-sm outline-none"
      />
      <div className="mt-3 flex items-center justify-between">
        {error ? <p className="text-destructive text-xs">{error}</p> : <span />}
        <Button type="submit" size="sm" disabled={isPosting || !content.trim()}>
          <Send size={14} /> Post
        </Button>
      </div>
    </form>
  );
}
