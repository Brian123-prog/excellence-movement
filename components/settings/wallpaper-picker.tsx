"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, RotateCcw, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  selectBuiltinWallpaper,
  setCustomWallpaper,
  resetWallpaper,
} from "@/lib/actions/preferences";
import { BUILTIN_WALLPAPERS } from "@/lib/chat-wallpapers";
import type { ChatWallpaperType } from "@/lib/supabase/database.types";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function WallpaperPicker({
  initialType,
  initialValue,
}: {
  initialType: ChatWallpaperType;
  initialValue: string | null;
}) {
  const router = useRouter();
  const [type, setType] = useState(initialType);
  const [value, setValue] = useState(initialValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectBuiltin(id: string) {
    setError(null);
    setType("builtin");
    setValue(id);
    const result = await selectBuiltinWallpaper(id);
    if (result.error) setError(result.error);
    router.refresh();
  }

  async function handleReset() {
    setError(null);
    setType("default");
    setValue(null);
    const result = await resetWallpaper();
    if (result.error) setError(result.error);
    router.refresh();
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Wallpaper must be a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("Image must be under 5MB.");
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in.");

      const ext = file.name.split(".").pop();
      const path = `${user.id}/wallpaper-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("wallpapers")
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;

      const result = await setCustomWallpaper(path);
      if (result.error) throw new Error(result.error);

      setType("custom");
      setValue(path);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <p className="text-muted-foreground mb-3 text-xs font-medium">Built-in patterns</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={handleReset}
          className={`border-border relative flex h-20 flex-col items-center justify-center gap-1 rounded-xl border bg-white text-xs ${type === "default" ? "ring-primary ring-2" : ""}`}
        >
          {type === "default" && (
            <Check size={14} className="text-primary absolute top-1.5 right-1.5" />
          )}
          <RotateCcw size={16} className="text-muted-foreground" />
          Default
        </button>
        {BUILTIN_WALLPAPERS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => handleSelectBuiltin(w.id)}
            className={`border-border relative h-20 rounded-xl border bg-white ${type === "builtin" && value === w.id ? "ring-primary ring-2" : ""}`}
            style={{ backgroundImage: w.backgroundImage, backgroundSize: w.backgroundSize }}
            aria-label={w.label}
          >
            {type === "builtin" && value === w.id && (
              <Check size={14} className="text-primary absolute top-1.5 right-1.5" />
            )}
          </button>
        ))}
      </div>

      <p className="text-muted-foreground mt-6 mb-3 text-xs font-medium">Custom image</p>
      <label
        htmlFor="wallpaper-upload"
        className="border-border bg-card hover:bg-muted/60 flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center"
      >
        <UploadCloud className="text-muted-foreground" size={20} />
        <span className="text-muted-foreground text-xs">
          {uploading ? "Uploading…" : "Click to upload an image (JPEG, PNG, or WebP, up to 5MB)"}
        </span>
        <input
          id="wallpaper-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={handleUpload}
          className="sr-only"
        />
      </label>
      {type === "custom" && (
        <p className="text-muted-foreground mt-2 text-xs">
          A custom image is currently active as your wallpaper.
        </p>
      )}

      {error && <p className="text-destructive mt-3 text-xs">{error}</p>}
    </div>
  );
}
