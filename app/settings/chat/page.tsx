import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import { WallpaperPicker } from "@/components/settings/wallpaper-picker";

export default async function ChatSettingsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold">Settings</h1>
      <SettingsTabs />

      <p className="text-muted-foreground -mt-4 mb-6 text-sm">
        Choose a wallpaper for your chat conversations. This is personal to you — it won&apos;t
        change what anyone you message sees.
      </p>

      <WallpaperPicker
        initialType={profile.chat_wallpaper_type}
        initialValue={profile.chat_wallpaper_value}
      />
    </div>
  );
}
