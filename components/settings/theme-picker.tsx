"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { updateThemeColor } from "@/lib/actions/preferences";
import { THEME_COLORS } from "@/lib/theme-colors";
import type { ThemeColor } from "@/lib/supabase/database.types";

export function ThemePicker({ initialColor }: { initialColor: ThemeColor }) {
  const [selected, setSelected] = useState<ThemeColor>(initialColor);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSelect(color: ThemeColor) {
    if (color === selected) return;
    const previous = selected;
    setSelected(color);
    setError(null);

    // Live-preview immediately by updating the attribute this page's
    // <html> already carries — the real source of truth is the DB write
    // below, which is what every future page load will read.
    document.documentElement.setAttribute("data-theme", color);

    startTransition(async () => {
      const result = await updateThemeColor(color);
      if (result.error) {
        setSelected(previous);
        document.documentElement.setAttribute("data-theme", previous);
        setError(result.error);
      }
    });
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
        {THEME_COLORS.map((theme) => (
          <button
            key={theme.value}
            type="button"
            onClick={() => handleSelect(theme.value)}
            disabled={isPending}
            aria-label={theme.label}
            aria-pressed={selected === theme.value}
            className="flex flex-col items-center gap-2"
          >
            <span
              className="border-border/60 flex h-11 w-11 items-center justify-center rounded-full border shadow-sm transition-transform hover:scale-105"
              style={{ backgroundColor: theme.swatch }}
            >
              {selected === theme.value && <Check size={18} className="text-white" />}
            </span>
            <span className="text-muted-foreground text-xs">{theme.label}</span>
          </button>
        ))}
      </div>

      {error && <p className="text-destructive mt-4 text-xs">{error}</p>}

      <div className="border-border bg-card mt-8 rounded-xl border p-5">
        <p className="text-muted-foreground mb-3 text-xs font-medium">Preview</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="bg-primary rounded-lg px-4 py-2 text-sm font-medium text-white">
            Primary button
          </span>
          <span className="border-border rounded-lg border px-4 py-2 text-sm font-medium">
            Secondary button
          </span>
          <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-medium">
            Badge
          </span>
          <span className="em-gradient-text text-sm font-semibold">Gradient text</span>
        </div>
      </div>
    </div>
  );
}
