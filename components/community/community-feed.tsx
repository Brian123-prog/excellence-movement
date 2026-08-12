"use client";

import { useRouter } from "next/navigation";
import { MessagesSquare } from "lucide-react";
import { PostComposer } from "@/components/community/post-composer";
import { PostCard } from "@/components/community/post-card";
import type { CommunityPost } from "@/lib/types/community";
import type { UserRole } from "@/lib/supabase/database.types";

export function CommunityFeed({
  posts,
  currentProfileId,
  currentRole,
  organizationId,
}: {
  posts: CommunityPost[];
  currentProfileId: string;
  currentRole: UserRole;
  organizationId: string;
}) {
  const router = useRouter();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      {currentRole === "student" && (
        <PostComposer
          organizationId={organizationId}
          authorId={currentProfileId}
          onPosted={() => router.refresh()}
        />
      )}

      {posts.length === 0 ? (
        <div className="border-border bg-card flex flex-col items-center gap-2 rounded-xl border p-12 text-center shadow-sm">
          <MessagesSquare className="text-muted-foreground" size={28} />
          <p className="text-muted-foreground text-sm">
            No posts yet — be the first to share something.
          </p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard key={post.id} post={post} currentProfileId={currentProfileId} />
        ))
      )}
    </div>
  );
}
