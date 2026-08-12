import { createClient } from "@/lib/supabase/server";
import type {
  CommunityAuthor,
  CommunityCommentRow,
  CommunityLikeRow,
  CommunityPost,
  CommunityPostRow,
} from "@/lib/types/community";

const FEED_LIMIT = 30;

export async function getCommunityFeed(
  organizationId: string,
  currentProfileId: string,
  currentRole: string,
): Promise<CommunityPost[]> {
  const supabase = await createClient();

  const { data: posts } = await supabase
    .from("community_posts")
    .select("id, organization_id, author_id, content, created_at")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(FEED_LIMIT)
    .returns<CommunityPostRow[]>();

  if (!posts || posts.length === 0) return [];

  const postIds = posts.map((p) => p.id);

  const [{ data: comments }, { data: likes }] = await Promise.all([
    supabase
      .from("community_comments")
      .select("id, post_id, author_id, content, created_at")
      .in("post_id", postIds)
      .order("created_at", { ascending: true })
      .returns<CommunityCommentRow[]>(),
    supabase
      .from("community_likes")
      .select("post_id, profile_id")
      .in("post_id", postIds)
      .returns<CommunityLikeRow[]>(),
  ]);

  const authorIds = Array.from(
    new Set([...posts.map((p) => p.author_id), ...(comments ?? []).map((c) => c.author_id)]),
  );
  const { data: authors } = authorIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, role")
        .in("id", authorIds)
        .returns<CommunityAuthor[]>()
    : { data: [] as CommunityAuthor[] };
  const authorById = new Map((authors ?? []).map((a) => [a.id, a]));

  const canModerate = currentRole === "tutor" || currentRole === "admin";
  const fallbackAuthor: CommunityAuthor = {
    id: "",
    full_name: "Unknown",
    role: "student",
  };

  const commentsByPost = new Map<string, CommunityPost["comments"]>();
  for (const c of comments ?? []) {
    const list = commentsByPost.get(c.post_id) ?? [];
    list.push({
      id: c.id,
      content: c.content,
      createdAt: c.created_at,
      author: authorById.get(c.author_id) ?? fallbackAuthor,
      canDelete: c.author_id === currentProfileId || canModerate,
    });
    commentsByPost.set(c.post_id, list);
  }

  const likesByPost = new Map<string, CommunityLikeRow[]>();
  for (const l of likes ?? []) {
    const list = likesByPost.get(l.post_id) ?? [];
    list.push(l);
    likesByPost.set(l.post_id, list);
  }

  return posts.map((p) => {
    const postLikes = likesByPost.get(p.id) ?? [];
    return {
      id: p.id,
      content: p.content,
      createdAt: p.created_at,
      author: authorById.get(p.author_id) ?? fallbackAuthor,
      likeCount: postLikes.length,
      likedByMe: postLikes.some((l) => l.profile_id === currentProfileId),
      comments: commentsByPost.get(p.id) ?? [],
      canDelete: p.author_id === currentProfileId || canModerate,
    };
  });
}
