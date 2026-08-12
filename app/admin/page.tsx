import Link from "next/link";
import { redirect } from "next/navigation";
import {
  UserCheck,
  GraduationCap,
  Users,
  BookOpen,
  Megaphone,
  ArrowRight,
} from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getAdminDashboardData } from "@/lib/queries/admin-dashboard";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";

const SHORTCUTS = [
  { href: "/admin/approvals", label: "Review approvals", icon: UserCheck },
  { href: "/admin/users", label: "Manage users", icon: Users },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/resources", label: "Resources", icon: BookOpen },
];

export default async function AdminDashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const data = await getAdminDashboardData(profile.organization_id);

  const stats = [
    { label: "Pending approvals", value: data.pendingCount, icon: UserCheck },
    { label: "Approved students", value: data.studentsCount, icon: GraduationCap },
    { label: "Approved tutors", value: data.tutorsCount, icon: Users },
    { label: "Resources", value: data.resourcesCount, icon: BookOpen },
    { label: "Announcements", value: data.announcementsCount, icon: Megaphone },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-2xl font-bold">
        Welcome back, {profile.full_name.split(" ")[0]}
      </h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Here&rsquo;s the current state of Excellence Movement.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="border-border bg-card rounded-xl border p-4 shadow-sm">
            <s.icon className="text-primary" size={18} />
            <p className="font-display mt-2 text-xl font-bold">{s.value}</p>
            <p className="text-muted-foreground mt-0.5 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SHORTCUTS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="border-border bg-card hover:border-primary/40 flex flex-col items-center gap-2 rounded-xl border p-4 text-center shadow-sm transition-colors"
          >
            <div className="bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-lg">
              <s.icon size={18} />
            </div>
            <span className="text-xs font-medium">{s.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-8 max-w-md">
        <DashboardCard title="Pending approvals" viewAllHref="/admin/approvals">
          {data.pendingPreview.length === 0 ? (
            <EmptyState label="No accounts waiting for approval." />
          ) : (
            <ul className="flex flex-col gap-3">
              {data.pendingPreview.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.full_name}</p>
                    <p className="text-muted-foreground truncate text-xs capitalize">
                      {p.role} · {p.email}
                    </p>
                  </div>
                  <ArrowRight size={12} className="text-muted-foreground shrink-0" />
                </li>
              ))}
            </ul>
          )}
        </DashboardCard>
      </div>
    </div>
  );
}
