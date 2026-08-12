"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createSession(formData: FormData) {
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

  await supabase.from("tutorial_sessions").insert({
    organization_id: profile.organization_id,
    tutor_id: user.id,
    title: String(formData.get("title")),
    location: String(formData.get("location") ?? "") || null,
    meeting_link: String(formData.get("meetingLink") ?? "") || null,
    level: String(formData.get("level") ?? "") || null,
    starts_at: new Date(String(formData.get("startsAt"))).toISOString(),
    ends_at: new Date(String(formData.get("endsAt"))).toISOString(),
  });

  redirect("/tutor/timetable");
}

export async function cancelSession(id: string) {
  const supabase = await createClient();
  await supabase.from("tutorial_sessions").update({ status: "cancelled" }).eq("id", id);
  revalidatePath("/tutor/timetable");
}
