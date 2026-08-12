import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getPendingProfiles } from "@/lib/queries/admin-approvals";
import { EmptyState } from "@/components/dashboard/dashboard-card";
import { ApprovalRow } from "@/components/admin/approval-row";

export default async function AdminApprovalsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const { pending, departmentsById } = await getPendingProfiles(profile.organization_id);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-bold">Approvals</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Student and tutor registrations waiting for a decision, oldest first.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        {pending.length === 0 ? (
          <div className="border-border bg-card rounded-xl border p-10 shadow-sm">
            <EmptyState label="No accounts waiting for approval." />
          </div>
        ) : (
          pending.map((p) => (
            <ApprovalRow
              key={p.id}
              profile={p}
              departmentName={p.department_id ? departmentsById.get(p.department_id) : undefined}
            />
          ))
        )}
      </div>
    </div>
  );
}
