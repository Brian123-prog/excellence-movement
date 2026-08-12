import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How does registration and approval work?",
    a: "You register as a student or tutor, and an admin reviews and approves your account. You'll be able to sign in as soon as that happens — there's no separate confirmation step to complete.",
  },
  {
    q: "Is Excellence Movement free to use?",
    a: "Course and access details are set by your organization's admins. Reach out through the contact form below for specifics.",
  },
  {
    q: "Can I use it without an internet connection?",
    a: "Yes — install it like an app and previously loaded notes, schedules, and resources stay available offline.",
  },
  {
    q: "How are tutors chosen?",
    a: "Tutors register the same way students do and are individually reviewed and approved by an admin before their profile goes live.",
  },
  {
    q: "What if I forget a deadline or session?",
    a: "The calendar and notification system surface upcoming tutorials, assignments, and CBTs automatically.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-primary text-sm font-semibold">FAQ</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-12 flex flex-col gap-3">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="border-border bg-card group rounded-xl border px-5 py-4 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
                {faq.q}
                <ChevronDown
                  size={16}
                  className="text-muted-foreground shrink-0 transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="text-muted-foreground mt-3 text-sm">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
