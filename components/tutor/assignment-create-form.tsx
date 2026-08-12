"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function AssignmentCreateForm({ organizationId }: { organizationId: string }) {
  const router = useRouter();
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

      const form = e.currentTarget;
      const formData = new FormData(form);
      const file = formData.get("attachment") as File | null;

      let attachmentUrl: string | null = null;
      if (file && file.size > 0) {
        const ext = file.name.split(".").pop();
        const path = `${organizationId}/${user.id}/assignments/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("resources").upload(path, file);
        if (uploadError) throw uploadError;
        attachmentUrl = supabase.storage.from("resources").getPublicUrl(path).data.publicUrl;
      }

      const { error: insertError } = await supabase.from("assignments").insert({
        organization_id: organizationId,
        tutor_id: user.id,
        title: String(formData.get("title")),
        instructions: String(formData.get("instructions")),
        attachment_url: attachmentUrl,
        due_at: new Date(String(formData.get("dueAt"))).toISOString(),
        max_score: Number(formData.get("maxScore") ?? 100),
      });
      if (insertError) throw insertError;

      router.push("/tutor/assignments");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium">Title</label>
        <input
          name="title"
          required
          className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium">Instructions</label>
        <textarea
          name="instructions"
          required
          rows={5}
          className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Due date</label>
          <input
            name="dueAt"
            type="datetime-local"
            required
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Max score</label>
          <input
            name="maxScore"
            type="number"
            defaultValue={100}
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium">
          Attachment <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <input name="attachment" type="file" className="text-sm" />
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" disabled={saving} className="self-start">
        {saving ? "Creating…" : "Create assignment"}
      </Button>
    </form>
  );
}
