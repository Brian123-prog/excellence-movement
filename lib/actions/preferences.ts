"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ChatWallpaperType, ThemeColor } from "@/lib/supabase/database.types";

export async function updateThemeColor(color: ThemeColor) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("profiles")
    .update({ theme_color: color })
    .eq("id", user.id);

  if (error) return { error: error.message };

  // Theme is read in the root layout, so every route needs to re-render
  // with the new data-theme attribute.
  revalidatePath("/", "layout");
  return { error: null };
}

export async function selectBuiltinWallpaper(wallpaperId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("profiles")
    .update({ chat_wallpaper_type: "builtin", chat_wallpaper_value: wallpaperId })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/chat");
  return { error: null };
}

// Called after the client has already uploaded the file directly to the
// private wallpapers bucket (same pattern as resource/avatar uploads) —
// this just records which object path is now the active wallpaper.
export async function setCustomWallpaper(storagePath: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  // Best-effort cleanup of any previous custom wallpaper file so storage
  // doesn't accumulate orphaned uploads every time someone changes it.
  const { data: existing } = await supabase
    .from("profiles")
    .select("chat_wallpaper_type, chat_wallpaper_value")
    .eq("id", user.id)
    .single();
  if (
    existing?.chat_wallpaper_type === "custom" &&
    existing.chat_wallpaper_value &&
    existing.chat_wallpaper_value !== storagePath
  ) {
    await supabase.storage.from("wallpapers").remove([existing.chat_wallpaper_value]);
  }

  const { error } = await supabase
    .from("profiles")
    .update({ chat_wallpaper_type: "custom", chat_wallpaper_value: storagePath })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/chat");
  return { error: null };
}

export async function resetWallpaper() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { data: existing } = await supabase
    .from("profiles")
    .select("chat_wallpaper_type, chat_wallpaper_value")
    .eq("id", user.id)
    .single();
  if (existing?.chat_wallpaper_type === "custom" && existing.chat_wallpaper_value) {
    await supabase.storage.from("wallpapers").remove([existing.chat_wallpaper_value]);
  }

  const { error } = await supabase
    .from("profiles")
    .update({ chat_wallpaper_type: "default" as ChatWallpaperType, chat_wallpaper_value: null })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/chat");
  return { error: null };
}
