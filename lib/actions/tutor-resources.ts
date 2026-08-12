"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function deleteResource(resourceId: string, fileUrl: string) {
  const supabase = await createClient();

  try {
    const path = new URL(fileUrl).pathname.split("/resources/")[1];
    if (path) await supabase.storage.from("resources").remove([path]);
  } catch {
    // best-effort — row delete below still proceeds
  }

  await supabase.from("resources").delete().eq("id", resourceId);
  revalidatePath("/tutor/resources");
  revalidatePath("/admin/resources");
}
