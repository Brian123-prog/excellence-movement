import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { RoleShell } from "@/components/layout/role-shell";

export default async function CommunityLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return <RoleShell profile={profile}>{children}</RoleShell>;
}
