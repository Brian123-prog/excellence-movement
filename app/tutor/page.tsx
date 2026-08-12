import Link from "next/link";
import { redirect } from "next/navigation";
import {
  UploadCloud,
  Megaphone,
  CalendarClock,
  ClipboardCheck,
  Users,
  FileEdit,
  ArrowRight,
} from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getTutorDashboardData } from "@/lib/queries/tutor-dashboard";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";

const SHORTCUTS = [
  { href: "/tutor/resources/new", label: "Upload resource", icon: UploadCloud },
  { href: "/tutor/announcements/new", label: "New announcement", icon: Megaphone },
  { href: "/tutor/timetable/new", label: "Schedule session", icon: CalendarClock },
  { href: "/tutor/cbt/new", label: "Create CBT", icon: ClipboardCheck },
];

export default async function TutorDashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const data = await getTutorDashboardData(profile.id, profile.organization_id);

  const stats = [
    { label: "Students in org", value: data.studentsCount, icon: Users },
    { label: "Resources uploaded", value: data.resourcesCount, icon: UploadCloud },
    { label: "CBTs created", value: data.cbtsCount, icon: ClipboardCheck },
    {
      label: "To grade",
      value: data.pendingAssignments.length + data.pendingCbes.length,
      icon: FileEdit,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-2xl font-bold">
        Welcome back, {profile.full_name.split(" ")[0]}
      </h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Here&rsquo;s an overview of your courses and what needs attention.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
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

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <DashboardCard title="Upcoming sessions" viewAllHref="/tutor/timetable">
          {data.upcomingSessions.length === 0 ? (
            <EmptyState label="Nothing scheduled." />
          ) : (
            <ul className="flex flex-col gap-3">
              {data.upcomingSessions.map((s) => (
                <li key={s.id} className="flex items-center gap-3">
                  <CalendarClock size={16} className="text-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{s.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {new Date(s.starts_at).toLocaleString(undefined, {
                        weekday: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DashboardCard>

        <DashboardCard title="Assignments to grade" viewAllHref="/tutor/assignments">
          {data.pendingAssignments.length === 0 ? (
            <EmptyState label="Nothing pending." />
          ) : (
            <ul className="flex flex-col gap-3">
              {data.pendingAssignments.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm">
                    {
                      ((Array.isArray(s.assignments) ? s.assignments[0] : s.assignments) as {
                        title: string;
                      } | null)?.title
                    }
                  </span>
                  <ArrowRight size={12} className="text-muted-foreground shrink-0" />
                </li>
              ))}
            </ul>
          )}
        </DashboardCard>

        <DashboardCard title="CBE submissions to grade" viewAllHref="/tutor/cbe">
          {data.pendingCbes.length === 0 ? (
            <EmptyState label="Nothing pending." />
          ) : (
            <ul className="flex flex-col gap-3">
              {data.pendingCbes.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm">
                    {
                      ((Array.isArray(s.cbes) ? s.cbes[0] : s.cbes) as { title: string } | null)
                        ?.title
                    }
                  </span>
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
