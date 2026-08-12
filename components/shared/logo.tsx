"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

type LogoProps = {
  /** "full" = mark + "EXCELLENCE MOVEMENT" wordmark. "mark" = just the EXM graphic, no wordmark text — for compact spots like sidebars. Both are landscape; neither is force-cropped to a square. */
  variant?: "full" | "mark";
  className?: string;
  /** Renders on a white chip so the logo reads correctly against dark/colored surfaces. */
  withChip?: boolean;
};

const SRC = { full: "/branding/logo.png", mark: "/branding/logo-mark.png" } as const;
// Natural pixel dimensions of the source files, so next/image can reserve
// the right aspect ratio before the image loads (no layout shift).
const DIMENSIONS = { full: { w: 864, h: 440 }, mark: { w: 856, h: 360 } } as const;

export function Logo({ variant = "full", className, withChip = false }: LogoProps) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <span
        className={cn(
          "font-display inline-flex items-center gap-1 text-lg font-extrabold tracking-tight",
          className,
        )}
      >
        <span className="em-gradient-text">EXM</span>
        {variant === "full" && (
          <span className="text-foreground hidden text-sm font-semibold sm:inline">
            Excellence Movement
          </span>
        )}
      </span>
    );
  }

  const dims = DIMENSIONS[variant];
  const img = (
    <Image
      src={SRC[variant]}
      alt="Excellence Movement"
      width={dims.w}
      height={dims.h}
      className={cn("h-8 w-auto", className)}
      priority
      onError={() => setFailed(true)}
    />
  );

  if (!withChip) return img;

  return (
    <span className="inline-flex items-center rounded-lg bg-white p-1.5 shadow-sm">{img}</span>
  );
}
