import { getNotifications } from "@/lib/queries/notifications";
import { getPendingCount } from "@/lib/queries/admin-dashboard";
import { StudentSidebar } from "@/components/layout/student-sidebar";
import { TutorSidebar } from "@/components/layout/tutor-sidebar";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { DashboardTopbar } from "@/components/layout/dashboard-topbar";
import { STUDENT_LINKS, TUTOR_LINKS, ADMIN_LINKS } from "@/lib/nav-links";
import type { CurrentProfile } from "@/lib/supabase/get-profile";

export async function RoleShell({
  profile,
  children,
}: {
  profile: CurrentProfile;
  children: React.ReactNode;
}) {
  const { notifications, unreadCount } = await getNotifications(profile.id);

  let sidebar: React.ReactNode;
  let pendingCount: number | undefined;
  if (profile.role === "tutor") {
    sidebar = <TutorSidebar />;
  } else if (profile.role === "admin") {
    pendingCount = await getPendingCount(profile.organization_id);
    sidebar = <AdminSidebar pendingCount={pendingCount} />;
  } else {
    sidebar = <StudentSidebar />;
  }

  const links =
    profile.role === "tutor" ? TUTOR_LINKS : profile.role === "admin" ? ADMIN_LINKS : STUDENT_LINKS;

  return (
    <div className="flex min-h-dvh">
      {sidebar}
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          fullName={profile.full_name}
          role={profile.role}
          notifications={notifications}
          unreadCount={unreadCount}
          links={links}
          pendingCount={pendingCount}
        />
        <main className="flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
