"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function AssignmentSubmitForm({ assignmentId }: { assignmentId: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in.");

      const formData = new FormData(e.currentTarget);
      const file = formData.get("file") as File | null;
      if (!file || file.size === 0) throw new Error("Attach a file to submit.");

      const ext = file.name.split(".").pop();
      const path = `${user.id}/assignments/${assignmentId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("submissions").upload(path, file);
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("submissions").getPublicUrl(path);

      const { error: insertError } = await supabase.from("assignment_submissions").upsert(
        {
          assignment_id: assignmentId,
          student_id: user.id,
          file_url: publicUrl,
          note: String(formData.get("note") ?? "") || null,
        },
        { onConflict: "assignment_id,student_id" },
      );
      if (insertError) throw insertError;

      router.refresh();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        Submit
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2">
      <input name="file" type="file" required className="text-xs" />
      <input
        name="note"
        placeholder="Note (optional)"
        className="border-border bg-background rounded-lg border px-2 py-1.5 text-xs outline-none"
      />
      {error && <p className="text-destructive text-xs">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={saving}>
          {saving ? "Submitting…" : "Confirm submission"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
