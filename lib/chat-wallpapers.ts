export interface BuiltinWallpaper {
  id: string;
  label: string;
  backgroundImage: string;
  backgroundSize?: string;
}

export const BUILTIN_WALLPAPERS: BuiltinWallpaper[] = [
  {
    id: "dots",
    label: "Dot grid",
    backgroundImage:
      "radial-gradient(circle, color-mix(in oklch, var(--em-primary) 22%, transparent) 1.5px, transparent 1.5px)",
    backgroundSize: "18px 18px",
  },
  {
    id: "diagonal",
    label: "Diagonal lines",
    backgroundImage:
      "repeating-linear-gradient(135deg, color-mix(in oklch, var(--em-primary) 10%, transparent) 0px, color-mix(in oklch, var(--em-primary) 10%, transparent) 1px, transparent 1px, transparent 14px)",
  },
  {
    id: "wash",
    label: "Soft wash",
    backgroundImage:
      "radial-gradient(ellipse at top left, color-mix(in oklch, var(--em-primary) 12%, transparent), transparent 60%), radial-gradient(ellipse at bottom right, color-mix(in oklch, var(--em-accent) 12%, transparent), transparent 60%)",
  },
  {
    id: "grid",
    label: "Grid",
    backgroundImage:
      "linear-gradient(color-mix(in oklch, var(--em-primary) 8%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklch, var(--em-primary) 8%, transparent) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
  },
];

export function getBuiltinWallpaper(id: string | null): BuiltinWallpaper | undefined {
  return BUILTIN_WALLPAPERS.find((w) => w.id === id);
}
