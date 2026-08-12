import {
  BookOpen,
  ClipboardCheck,
  MessagesSquare,
  Trophy,
  CalendarClock,
  Users,
  Bell,
  WifiOff,
} from "lucide-react";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Resource library",
    body: "Notes, slides, and videos organized by subject and course — searchable, filterable, tracked.",
  },
  {
    icon: ClipboardCheck,
    title: "CBT & CBE practice",
    body: "Randomized computer-based tests and exams with automatic grading and detailed results.",
  },
  {
    icon: CalendarClock,
    title: "Timetable & calendar",
    body: "One realtime schedule for tutorials, assignments, and deadlines — always up to date.",
  },
  {
    icon: Trophy,
    title: "Leaderboard",
    body: "Quiz scores, CBT results, and attendance roll up into a ranking that rewards consistency.",
  },
  {
    icon: MessagesSquare,
    title: "Realtime chat",
    body: "Direct messaging between students and tutors, with read receipts and file sharing.",
  },
  {
    icon: Users,
    title: "Community",
    body: "A moderated space for students to ask questions, share wins, and help each other.",
  },
  {
    icon: Bell,
    title: "Announcements",
    body: "Tutors and admins post updates that reach every student automatically.",
  },
  {
    icon: WifiOff,
    title: "Works offline",
    body: "Install it like an app. Keep reading notes and reviewing schedules without a connection.",
  },
];

export function Features() {
  return (
    <section id="features" className="bg-muted/40 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-primary text-sm font-semibold">Features</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
            Everything a tutorial program needs, already connected
          </h2>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="border-border bg-card group rounded-xl border p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
                <feature.icon size={20} />
              </div>
              <h3 className="font-display mt-4 text-base font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm">{feature.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
