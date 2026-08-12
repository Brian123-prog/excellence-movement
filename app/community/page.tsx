import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getCommunityFeed } from "@/lib/queries/community";
import { CommunityFeed } from "@/components/community/community-feed";

export default async function CommunityPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const posts = await getCommunityFeed(profile.organization_id, profile.id, profile.role);

  return (
    <div>
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-2xl font-bold">Community</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {profile.role === "student"
            ? "Share what's on your mind and support each other."
            : "Students' posts, open for you to support or moderate."}
        </p>
      </div>

      <div className="mt-6">
        <CommunityFeed
          posts={posts}
          currentProfileId={profile.id}
          currentRole={profile.role}
          organizationId={profile.organization_id}
        />
      </div>
    </div>
  );
}
