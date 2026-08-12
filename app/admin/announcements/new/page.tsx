import { createAnnouncement } from "@/lib/actions/tutor-announcements";
import { Button } from "@/components/ui/button";

export default function NewAdminAnnouncementPage() {
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold">New announcement</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Every approved student in your organization is notified automatically.
      </p>

      <form
        action={createAnnouncement.bind(null, "/admin/announcements")}
        className="mt-6 flex flex-col gap-4"
      >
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
        <div className="flex flex-col gap-1.5">
          <label htmlFor="category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            name="category"
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          >
            <option value="general">General</option>
            <option value="academic">Academic</option>
            <option value="event">Event</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="content" className="text-sm font-medium">
            Content
          </label>
          <textarea
            id="content"
            name="content"
            required
            rows={5}
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <Button type="submit" className="self-start">
          Publish
        </Button>
      </form>
    </div>
  );
}
