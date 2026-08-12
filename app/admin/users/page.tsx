import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getUsers } from "@/lib/queries/admin-users";
import { UserRow } from "@/components/admin/user-row";
import type { UserRole, UserStatus } from "@/lib/supabase/database.types";

const ROLE_FILTERS: { label: string; value?: UserRole }[] = [
  { label: "All roles" },
  { label: "Students", value: "student" },
  { label: "Tutors", value: "tutor" },
  { label: "Admins", value: "admin" },
];

const STATUS_FILTERS: { label: string; value?: UserStatus }[] = [
  { label: "All statuses" },
  { label: "Approved", value: "approved" },
  { label: "Suspended", value: "suspended" },
  { label: "Rejected", value: "rejected" },
];

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; status?: string; q?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const { role, status, q } = await searchParams;
  const users = await getUsers(profile.organization_id, {
    role: role as UserRole | undefined,
    status: status as UserStatus | undefined,
    search: q,
  });

  function buildHref(next: { role?: string; status?: string }) {
    const params = new URLSearchParams();
    const nextRole = next.role !== undefined ? next.role : role;
    const nextStatus = next.status !== undefined ? next.status : status;
    if (nextRole) params.set("role", nextRole);
    if (nextStatus) params.set("status", nextStatus);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/admin/users?${qs}` : "/admin/users";
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-2xl font-bold">Users</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Manage approved, suspended, and rejected accounts. New applicants are reviewed on{" "}
        <a href="/admin/approvals" className="text-primary underline-offset-4 hover:underline">
          Approvals
        </a>
        .
      </p>

      <form method="get" className="mt-6">
        <input
          type="text"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search by name or email…"
          className="border-border bg-card w-full rounded-lg border px-4 py-2.5 text-sm outline-none"
        />
        {role && <input type="hidden" name="role" value={role} />}
        {status && <input type="hidden" name="status" value={status} />}
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {ROLE_FILTERS.map((f) => (
          <a
            key={f.label}
            href={buildHref({ role: f.value })}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              role === f.value || (!role && !f.value)
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground"
            }`}
          >
            {f.label}
          </a>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <a
            key={f.label}
            href={buildHref({ status: f.value })}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              status === f.value || (!status && !f.value)
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground"
            }`}
          >
            {f.label}
          </a>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {users.length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">
            No users match these filters.
          </p>
        ) : (
          users.map((u) => <UserRow key={u.id} user={u} isSelf={u.id === profile.id} />)
        )}
      </div>
    </div>
  );
}
