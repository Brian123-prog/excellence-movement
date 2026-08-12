import { Quote } from "lucide-react";

const PLACEHOLDER_TESTIMONIALS = [1, 2, 3];

export function Testimonials() {
  return (
    <section className="bg-muted/40 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-primary text-sm font-semibold">Testimonials</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
            What students and tutors say
          </h2>
          <p className="text-muted-foreground mt-3 text-sm">
            Real testimonials are added by admins as they come in — these are placeholders.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {PLACEHOLDER_TESTIMONIALS.map((i) => (
            <div key={i} className="border-border bg-card rounded-xl border p-6 shadow-sm">
              <Quote className="text-primary/40" size={22} />
              <p className="text-muted-foreground mt-4 text-sm italic">
                Testimonial content will appear here once submitted and approved.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <div className="bg-muted h-9 w-9 rounded-full" />
                <div>
                  <p className="text-sm font-semibold">Student or tutor name</p>
                  <p className="text-muted-foreground text-xs">Role · Department</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
