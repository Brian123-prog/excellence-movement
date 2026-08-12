import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { CbtBuilderForm } from "@/components/tutor/cbt-builder-form";

export default async function NewCbtPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold">Create a CBT</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Build a randomized, auto-graded practice test.
      </p>
      <div className="mt-6">
        <CbtBuilderForm organizationId={profile.organization_id} />
      </div>
    </div>
  );
}
