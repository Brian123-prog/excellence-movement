"use client";

import { useState } from "react";
import { Heart, MessageCircle, Trash2, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CommunityComment, CommunityPost } from "@/lib/types/community";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function PostCard({
  post,
  currentProfileId,
}: {
  post: CommunityPost;
  currentProfileId: string;
}) {
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [comments, setComments] = useState<CommunityComment[]>(post.comments);
  const [showComments, setShowComments] = useState(false);
  const [draft, setDraft] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  if (deleted) return null;

  async function toggleLike() {
    const supabase = createClient();
    if (liked) {
      setLiked(false);
      setLikeCount((n) => n - 1);
      await supabase
        .from("community_likes")
        .delete()
        .eq("post_id", post.id)
        .eq("profile_id", currentProfileId);
    } else {
      setLiked(true);
      setLikeCount((n) => n + 1);
      await supabase
        .from("community_likes")
        .insert({ post_id: post.id, profile_id: currentProfileId });
    }
  }

  async function handleDeletePost() {
    const supabase = createClient();
    const { error } = await supabase.from("community_posts").delete().eq("id", post.id);
    if (!error) setDeleted(true);
  }

  async function handleDeleteComment(commentId: string) {
    const supabase = createClient();
    const { error } = await supabase.from("community_comments").delete().eq("id", commentId);
    if (!error) setComments((prev) => prev.filter((c) => c.id !== commentId));
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    setIsPosting(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("community_comments")
      .insert({ post_id: post.id, author_id: currentProfileId, content: trimmed })
      .select("id, post_id, author_id, content, created_at")
      .single();
    setIsPosting(false);

    if (!error && data) {
      setComments((prev) => [
        ...prev,
        {
          id: data.id,
          content: data.content,
          createdAt: data.created_at,
          author: { id: currentProfileId, full_name: "You", role: "student" },
          canDelete: true,
        },
      ]);
      setDraft("");
      setShowComments(true);
    }
  }

  return (
    <div className="border-border bg-card rounded-xl border p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
          {initials(post.author.full_name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{post.author.full_name}</p>
            <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium capitalize">
              {post.author.role}
            </span>
          </div>
          <p className="text-muted-foreground text-xs">{timeAgo(post.createdAt)}</p>
        </div>
        {post.canDelete && (
          <button
            onClick={handleDeletePost}
            className="text-destructive hover:bg-destructive/10 shrink-0 rounded-lg p-1.5"
            aria-label="Delete post"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <p className="mt-3 text-sm whitespace-pre-wrap">{post.content}</p>

      <div className="text-muted-foreground mt-4 flex items-center gap-4 text-xs">
        <button
          onClick={toggleLike}
          className={`flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors ${liked ? "text-primary" : "hover:text-foreground"}`}
        >
          <Heart size={15} fill={liked ? "currentColor" : "none"} />
          {likeCount > 0 ? likeCount : "Like"}
        </button>
        <button
          onClick={() => setShowComments((v) => !v)}
          className="hover:text-foreground flex items-center gap-1.5 rounded-lg px-2 py-1"
        >
          <MessageCircle size={15} />
          {comments.length > 0 ? comments.length : "Comment"}
        </button>
      </div>

      {showComments && (
        <div className="border-border mt-4 flex flex-col gap-3 border-t pt-4">
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2.5">
              <div className="bg-muted text-muted-foreground flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold">
                {initials(c.author.full_name)}
              </div>
              <div className="bg-muted min-w-0 flex-1 rounded-xl px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold">{c.author.full_name}</p>
                  {c.canDelete && (
                    <button
                      onClick={() => handleDeleteComment(c.id)}
                      className="text-muted-foreground hover:text-destructive shrink-0"
                      aria-label="Delete comment"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-xs">{c.content}</p>
              </div>
            </div>
          ))}

          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a comment…"
              className="border-border bg-background flex-1 rounded-lg border px-3 py-1.5 text-xs outline-none"
            />
            <button
              type="submit"
              disabled={isPosting || !draft.trim()}
              className="text-primary shrink-0 disabled:opacity-40"
              aria-label="Send comment"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
