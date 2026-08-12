import Link from "next/link";
import { FileText, Download, Eye, Plus, Trash2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { deleteResource } from "@/lib/actions/tutor-resources";
import { Button } from "@/components/ui/button";
import type { ResourceRow } from "@/lib/types/dashboard";

export default async function AdminResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const { subject } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("resources")
    .select("*")
    .eq("organization_id", profile.organization_id)
    .order("created_at", { ascending: false });
  if (subject) query = query.eq("subject", subject);
  const { data: resources } = await query.returns<ResourceRow[]>();

  const { data: subjectRows } = await supabase
    .from("resources")
    .select("subject")
    .eq("organization_id", profile.organization_id)
    .not("subject", "is", null);
  const subjects = Array.from(new Set((subjectRows ?? []).map((r) => r.subject).filter(Boolean)));

  const uploaderIds = Array.from(new Set((resources ?? []).map((r) => r.uploader_id)));
  const { data: uploaders } = uploaderIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", uploaderIds)
    : { data: [] as { id: string; full_name: string }[] };
  const uploaderNameById = new Map((uploaders ?? []).map((u) => [u.id, u.full_name]));

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Resources</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Every resource uploaded across your organization.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/resources/new">
            <Plus size={14} /> Upload
          </Link>
        </Button>
      </div>

      {subjects.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href="/admin/resources"
            className={`rounded-full border px-3 py-1 text-xs font-medium ${!subject ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
          >
            All
          </a>
          {subjects.map((s) => (
            <a
              key={s}
              href={`/admin/resources?subject=${encodeURIComponent(s!)}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${subject === s ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
            >
              {s}
            </a>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {(resources ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No resources yet.</p>
        ) : (
          resources!.map((r) => (
            <div
              key={r.id}
              className="border-border bg-card flex items-center gap-4 rounded-xl border p-4 shadow-sm"
            >
              <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-lg">
                <FileText size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{r.title}</p>
                <div className="text-muted-foreground/80 mt-1 flex items-center gap-3 text-[11px]">
                  <span className="uppercase">{r.file_type}</span>
                  <span>{uploaderNameById.get(r.uploader_id) ?? "Unknown uploader"}</span>
                  <span className="flex items-center gap-1">
                    <Eye size={11} /> {r.view_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <Download size={11} /> {r.download_count}
                  </span>
                </div>
              </div>
              <form action={deleteResource.bind(null, r.id, r.file_url)}>
                <button
                  type="submit"
                  className="text-destructive hover:bg-destructive/10 rounded-lg p-2"
                >
                  <Trash2 size={16} />
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
