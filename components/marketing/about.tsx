import Image from "next/image";
import { MARKETING_PHOTOS } from "@/lib/marketing-photos";

const PILLARS = [
  {
    title: "Guided, not generic",
    body: "Tutors structure every course around real outcomes — assignments, CBTs, and feedback that actually track progress.",
  },
  {
    title: "Built on discipline and faith",
    body: "Excellence Movement pairs consistent, structured learning with the conviction that character and faith shape lasting excellence.",
  },
  {
    title: "One place, not ten apps",
    body: "Resources, timetable, chat, community, and results live in a single dashboard instead of scattered group chats and folders.",
  },
];

export function About() {
  return (
    <section id="about" className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="max-w-2xl">
            <p className="text-primary text-sm font-semibold">About Excellence Movement</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              A tutorial platform built around how students actually improve
            </h2>
            <p className="text-muted-foreground mt-4 text-base">
              Excellence Movement started as a tutorial program and grew into a full learning
              platform — because progress needs more than a class, it needs resources,
              accountability, and a community pulling in the same direction.
            </p>
          </div>

          <div className="relative mx-auto aspect-[4/3] w-full max-w-lg overflow-hidden rounded-3xl shadow-lg lg:order-last">
            <Image
              src={MARKETING_PHOTOS.achievement}
              alt="A graduate celebrating academic achievement"
              fill
              sizes="(min-width: 1024px) 32rem, 90vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="border-border bg-card rounded-xl border p-6 shadow-sm"
            >
              <h3 className="font-display text-lg font-semibold">{pillar.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm">{pillar.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
