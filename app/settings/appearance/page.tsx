import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { ThemePicker } from "@/components/settings/theme-picker";
import { SettingsTabs } from "@/components/settings/settings-tabs";

export default async function AppearanceSettingsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold">Settings</h1>
      <SettingsTabs />

      <p className="text-muted-foreground -mt-4 mb-6 text-sm">
        Choose an accent color for your Excellence Movement.
      </p>

      <ThemePicker initialColor={profile.theme_color} />
    </div>
  );
}
