import Link from "next/link";
import { BookOpen, CalendarDays, ClipboardCheck, Trophy } from "lucide-react";

const SHORTCUTS = [
  { href: "/student/resources", label: "Resources", icon: BookOpen },
  { href: "/student/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/student/cbt", label: "Practice CBT", icon: ClipboardCheck },
  { href: "/student/leaderboard", label: "Leaderboard", icon: Trophy },
];

export function QuickShortcuts() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
  );
}
