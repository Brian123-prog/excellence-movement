"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createAnnouncement(redirectTo: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login");

  await supabase.from("announcements").insert({
    organization_id: profile.organization_id,
    author_id: user.id,
    title: String(formData.get("title")),
    content: String(formData.get("content")),
    category: String(formData.get("category") ?? "general"),
  });

  redirect(redirectTo);
}

export async function deleteAnnouncement(id: string) {
  const supabase = await createClient();
  await supabase.from("announcements").delete().eq("id", id);
  revalidatePath("/tutor/announcements");
  revalidatePath("/admin/announcements");
}
