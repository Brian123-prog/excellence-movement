"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { CbeSubmissionType } from "@/lib/types/tutor";

export function CbeSubmitForm({
  cbeId,
  submissionType,
}: {
  cbeId: string;
  submissionType: CbeSubmissionType;
}) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const needsFile = submissionType === "image" || submissionType === "document";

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
      let fileUrl: string | null = null;

      if (needsFile) {
        const file = formData.get("file") as File | null;
        if (!file || file.size === 0) throw new Error("Attach a file to submit.");
        const ext = file.name.split(".").pop();
        const path = `${user.id}/cbe/${cbeId}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("submissions").upload(path, file);
        if (uploadError) throw uploadError;
        fileUrl = supabase.storage.from("submissions").getPublicUrl(path).data.publicUrl;
      }

      const { error: upsertError } = await supabase.from("cbe_submissions").upsert(
        {
          cbe_id: cbeId,
          student_id: user.id,
          content: needsFile ? null : String(formData.get("content") ?? ""),
          file_url: fileUrl,
          submitted_at: new Date().toISOString(),
        },
        { onConflict: "cbe_id,student_id" },
      );
      if (upsertError) throw upsertError;

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      {needsFile ? (
        <input name="file" type="file" required className="text-sm" />
      ) : (
        <textarea
          name="content"
          required
          rows={12}
          placeholder={
            submissionType === "programming" ? "Write your solution here…" : "Write your answer here…"
          }
          className="border-border bg-card rounded-lg border px-3 py-2 font-mono text-sm outline-none"
        />
      )}
      {error && <p className="text-destructive text-sm">{error}</p>}
      <Button type="submit" disabled={saving} size="lg" className="self-start">
        {saving ? "Submitting…" : "Submit"}
      </Button>
    </form>
  );
}
