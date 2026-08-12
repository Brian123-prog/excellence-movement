import { createCbe } from "@/lib/actions/tutor-cbe";
import { Button } from "@/components/ui/button";

export default function NewCbePage() {
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold">Create a CBE</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        A timed computer-based exam — essay, typed, image, document, or programming answers.
      </p>

      <form action={createCbe} className="mt-6 flex flex-col gap-4">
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
          <label htmlFor="prompt" className="text-sm font-medium">
            Exam prompt / question
          </label>
          <textarea
            id="prompt"
            name="prompt"
            required
            rows={5}
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="submissionType" className="text-sm font-medium">
              Answer type
            </label>
            <select
              id="submissionType"
              name="submissionType"
              className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
            >
              <option value="essay">Essay</option>
              <option value="typed">Typed answer</option>
              <option value="image">Image upload</option>
              <option value="document">Document upload</option>
              <option value="programming">Programming</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="duration" className="text-sm font-medium">
              Duration (minutes)
            </label>
            <input
              id="duration"
              name="duration"
              type="number"
              defaultValue={60}
              min={10}
              className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="maxScore" className="text-sm font-medium">
            Max score
          </label>
          <input
            id="maxScore"
            name="maxScore"
            type="number"
            defaultValue={100}
            className="border-border bg-card w-32 rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <Button type="submit" className="self-start">
          Create CBE
        </Button>
      </form>
    </div>
  );
}
