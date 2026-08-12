import type { ThemeColor } from "@/lib/supabase/database.types";

export const THEME_COLORS: { value: ThemeColor; label: string; swatch: string }[] = [
  { value: "indigo", label: "Indigo", swatch: "#4F46E5" },
  { value: "red", label: "Red", swatch: "#DC2626" },
  { value: "green", label: "Green", swatch: "#16A34A" },
  { value: "orange", label: "Orange", swatch: "#EA580C" },
  { value: "pink", label: "Pink", swatch: "#DB2777" },
  { value: "yellow", label: "Yellow", swatch: "#B45309" },
  { value: "teal", label: "Teal", swatch: "#0D9488" },
  { value: "purple", label: "Purple", swatch: "#9333EA" },
];

export const DEFAULT_THEME_COLOR: ThemeColor = "indigo";
