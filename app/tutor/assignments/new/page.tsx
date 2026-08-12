import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { AssignmentCreateForm } from "@/components/tutor/assignment-create-form";

export default async function NewAssignmentPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold">New assignment</h1>
      <div className="mt-6">
        <AssignmentCreateForm organizationId={profile.organization_id} />
      </div>
    </div>
  );
}
