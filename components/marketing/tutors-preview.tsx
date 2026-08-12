import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

// Real, approved tutor data replaces these once tutors register and admins
// approve them (Step 6 admin panel). This preview stays functionally wired
// to real data on the dedicated /tutors page — these three cards are the
// explicit "placeholder, populated later" the spec asks for.
const PLACEHOLDER_TUTORS = [
  { name: "Tutor name", subject: "Subject area", initials: "TN" },
  { name: "Tutor name", subject: "Subject area", initials: "TN" },
  { name: "Tutor name", subject: "Subject area", initials: "TN" },
];

export function TutorsPreview() {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-primary text-sm font-semibold">Meet the Tutors</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              Taught by people who show their work
            </h2>
          </div>
          <Button asChild variant="secondary">
            <Link href="/tutors">
              View all tutors <ArrowRight size={16} />
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {PLACEHOLDER_TUTORS.map((tutor, i) => (
            <div
              key={i}
              className="border-border bg-card rounded-xl border p-6 text-center shadow-sm"
            >
              <div className="em-gradient-bg mx-auto flex h-16 w-16 items-center justify-center rounded-full text-lg font-semibold text-white">
                {tutor.initials}
              </div>
              <h3 className="font-display mt-4 text-base font-semibold">{tutor.name}</h3>
              <p className="text-muted-foreground mt-1 flex items-center justify-center gap-1.5 text-sm">
                <GraduationCap size={14} /> {tutor.subject}
              </p>
              <p className="text-muted-foreground/70 mt-3 text-xs">Profile added by admin</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
