import { createSession } from "@/lib/actions/tutor-timetable";
import { Button } from "@/components/ui/button";

export default function NewSessionPage() {
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold">Schedule a session</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Students see this on their calendar and dashboard immediately.
      </p>

      <form action={createSession} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="startsAt" className="text-sm font-medium">
              Starts
            </label>
            <input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              required
              className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="endsAt" className="text-sm font-medium">
              Ends
            </label>
            <input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              required
              className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="location" className="text-sm font-medium">
              Location <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              id="location"
              name="location"
              className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="level" className="text-sm font-medium">
              Level <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              id="level"
              name="level"
              placeholder="e.g. 200"
              className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="meetingLink" className="text-sm font-medium">
            Meeting link <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <input
            id="meetingLink"
            name="meetingLink"
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <Button type="submit" className="self-start">
          Schedule
        </Button>
      </form>
    </div>
  );
}
