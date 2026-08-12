"use server";

import { createClient } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validations/contact";

export type ContactActionState = { error: string | null; success: boolean };

export async function submitContactMessage(
  _prevState: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again.", success: false };
  }

  const supabase = await createClient();
  const { data: org } = await supabase.from("organizations").select("id").limit(1).single();

  if (!org) {
    return { error: "Something went wrong. Try again shortly.", success: false };
  }

  const { error } = await supabase.from("contact_messages").insert({
    organization_id: org.id,
    ...parsed.data,
  });

  if (error) {
    return { error: "Something went wrong. Try again shortly.", success: false };
  }

  return { error: null, success: true };
}
