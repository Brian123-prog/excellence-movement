import {
  LayoutDashboard,
  BookOpen,
  FileEdit,
  ClipboardCheck,
  CalendarDays,
  Trophy,
  User,
  MessagesSquare,
  Users,
  Settings,
  UploadCloud,
  Megaphone,
  CalendarClock,
  BarChart3,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

export interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  soon?: boolean;
}

export const STUDENT_LINKS: NavLink[] = [
  { href: "/student", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/student/resources", label: "Resources", icon: BookOpen },
  { href: "/student/assignments", label: "Assignments", icon: FileEdit },
  { href: "/student/cbt", label: "CBT", icon: ClipboardCheck },
  { href: "/student/cbe", label: "CBE", icon: FileEdit },
  { href: "/student/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/student/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/community", label: "Community", icon: Users },
  { href: "/chat", label: "Chat", icon: MessagesSquare },
  { href: "/student/profile", label: "Profile", icon: User },
  { href: "/settings/appearance", label: "Settings", icon: Settings },
];

export const TUTOR_LINKS: NavLink[] = [
  { href: "/tutor", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/tutor/resources", label: "Resources", icon: UploadCloud },
  { href: "/tutor/announcements", label: "Announcements", icon: Megaphone },
  { href: "/tutor/timetable", label: "Timetable", icon: CalendarClock },
  { href: "/tutor/cbt", label: "CBT", icon: ClipboardCheck },
  { href: "/tutor/cbe", label: "CBE", icon: FileEdit },
  { href: "/tutor/assignments", label: "Assignments", icon: FileEdit },
  { href: "/tutor/performance", label: "Student performance", icon: BarChart3 },
  { href: "/community", label: "Community", icon: Users },
  { href: "/chat", label: "Chat", icon: MessagesSquare },
  { href: "/settings/appearance", label: "Settings", icon: Settings },
];

export const ADMIN_LINKS: NavLink[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/approvals", label: "Approvals", icon: UserCheck },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/resources", label: "Resources", icon: BookOpen },
  { href: "/community", label: "Community", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, soon: true },
  { href: "/chat", label: "Chat", icon: MessagesSquare },
  { href: "/settings/appearance", label: "Settings", icon: Settings },
];
