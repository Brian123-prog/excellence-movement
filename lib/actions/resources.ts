"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function downloadResource(resourceId: string, fileUrl: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await supabase.from("resource_downloads").insert({ resource_id: resourceId, student_id: user.id });
  }
  redirect(fileUrl);
}
