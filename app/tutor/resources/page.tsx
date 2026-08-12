import Link from "next/link";
import { FileText, Download, Eye, Plus, Trash2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { deleteResource } from "@/lib/actions/tutor-resources";
import { Button } from "@/components/ui/button";
import type { ResourceRow } from "@/lib/types/dashboard";

export default async function TutorResourcesPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: resources } = await supabase
    .from("resources")
    .select("*")
    .eq("uploader_id", profile.id)
    .order("created_at", { ascending: false })
    .returns<ResourceRow[]>();

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Your resources</h1>
          <p className="text-muted-foreground mt-1 text-sm">Notes, slides, and videos you&apos;ve uploaded.</p>
        </div>
        <Button asChild size="sm">
          <Link href="/tutor/resources/new">
            <Plus size={14} /> Upload
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {(resources ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">Nothing uploaded yet.</p>
        ) : (
          resources!.map((r) => (
            <div key={r.id} className="border-border bg-card flex items-center gap-4 rounded-xl border p-4 shadow-sm">
              <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-lg">
                <FileText size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{r.title}</p>
                <div className="text-muted-foreground/80 mt-1 flex items-center gap-3 text-[11px]">
                  <span className="uppercase">{r.file_type}</span>
                  <span className="flex items-center gap-1">
                    <Eye size={11} /> {r.view_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <Download size={11} /> {r.download_count}
                  </span>
                </div>
              </div>
              <form action={deleteResource.bind(null, r.id, r.file_url)}>
                <button type="submit" className="text-destructive hover:bg-destructive/10 rounded-lg p-2">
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
