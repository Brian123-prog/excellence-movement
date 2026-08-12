"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { ResourceType } from "@/lib/types/dashboard";

const TYPE_OPTIONS: { value: ResourceType; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "doc", label: "Word document" },
  { value: "ppt", label: "PowerPoint" },
  { value: "xls", label: "Excel" },
  { value: "image", label: "Image" },
  { value: "video", label: "Video" },
  { value: "audio", label: "Audio" },
  { value: "archive", label: "ZIP / RAR" },
  { value: "other", label: "Other" },
];

export function ResourceUploadForm({
  organizationId,
  redirectTo = "/tutor/resources",
}: {
  organizationId: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [uploading, setUploading] = React.useState(false);
  const [progressLabel, setProgressLabel] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [fileType, setFileType] = React.useState<ResourceType>("pdf");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) {
      setError("Choose a file to upload.");
      return;
    }

    setUploading(true);
    setProgressLabel("Uploading file…");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in.");

      const ext = file.name.split(".").pop();
      const path = `${organizationId}/${user.id}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("resources")
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("resources").getPublicUrl(path);

      setProgressLabel("Saving details…");

      const tagsRaw = String(formData.get("tags") ?? "");
      const { error: insertError } = await supabase.from("resources").insert({
        organization_id: organizationId,
        uploader_id: user.id,
        title: String(formData.get("title")),
        description: String(formData.get("description") ?? "") || null,
        subject: String(formData.get("subject") ?? "") || null,
        file_type: fileType,
        file_url: publicUrl,
        file_size_bytes: file.size,
        tags: tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      if (insertError) throw insertError;

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="subject" className="text-sm font-medium">
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fileType" className="text-sm font-medium">
            File type
          </label>
          <select
            id="fileType"
            value={fileType}
            onChange={(e) => setFileType(e.target.value as ResourceType)}
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
          >
            {TYPE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="tags" className="text-sm font-medium">
          Tags <span className="text-muted-foreground font-normal">(comma-separated)</span>
        </label>
        <input
          id="tags"
          name="tags"
          placeholder="algebra, week-3, past-questions"
          className="border-border bg-card rounded-lg border px-3 py-2 text-sm outline-none"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="file" className="text-sm font-medium">
          File
        </label>
        <label
          htmlFor="file"
          className="border-border bg-card hover:bg-muted/60 flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center"
        >
          <UploadCloud className="text-muted-foreground" size={22} />
          <span className="text-muted-foreground text-xs">Click to choose a file, or drag it here</span>
          <input id="file" name="file" type="file" required className="sr-only" />
        </label>
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" disabled={uploading} className="self-start">
        {uploading ? progressLabel : "Upload resource"}
      </Button>
    </form>
  );
}
