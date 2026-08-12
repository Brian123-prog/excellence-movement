import { Inter, Manrope, JetBrains_Mono } from "next/font/google";

/**
 * Type system for Excellence Movement:
 * - Manrope (display): headings, hero copy, stat callouts. Geometric with
 *   enough personality to feel distinct from a generic dashboard, still
 *   restrained enough for a premium/institutional feel.
 * - Inter (sans/body): UI chrome, forms, body copy. Optimized for small
 *   sizes and data-dense dashboard layouts.
 * - JetBrains Mono (mono): timers, scores, timestamps, IDs — anywhere a
 *   fixed-width numeral matters (CBT countdowns, leaderboard points).
 */

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const fontVariables = `${manrope.variable} ${inter.variable} ${jetbrainsMono.variable}`;
