import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { ResourceUploadForm } from "@/components/tutor/resource-upload-form";

export default async function NewAdminResourcePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold">Upload a resource</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Notes, slides, past questions, or videos — students see this immediately.
      </p>
      <div className="mt-6">
        <ResourceUploadForm organizationId={profile.organization_id} redirectTo="/admin/resources" />
      </div>
    </div>
  );
}
