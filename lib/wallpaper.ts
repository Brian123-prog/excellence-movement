import { createClient } from "@/lib/supabase/server";
import { getBuiltinWallpaper } from "@/lib/chat-wallpapers";
import type { ChatWallpaperType } from "@/lib/supabase/database.types";

export interface WallpaperStyle {
  backgroundImage?: string;
  backgroundSize?: string;
}

const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour — regenerated on every page load

export async function resolveWallpaperStyle(
  type: ChatWallpaperType,
  value: string | null,
): Promise<WallpaperStyle> {
  if (type === "builtin" && value) {
    const builtin = getBuiltinWallpaper(value);
    if (builtin) {
      return { backgroundImage: builtin.backgroundImage, backgroundSize: builtin.backgroundSize };
    }
  }

  if (type === "custom" && value) {
    const supabase = await createClient();
    const { data } = await supabase.storage
      .from("wallpapers")
      .createSignedUrl(value, SIGNED_URL_TTL_SECONDS);
    if (data?.signedUrl) {
      return { backgroundImage: `url(${data.signedUrl})`, backgroundSize: "cover" };
    }
  }

  return {};
}
