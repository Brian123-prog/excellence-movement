import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { fontVariables } from "@/lib/fonts";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { DEFAULT_THEME_COLOR } from "@/lib/theme-colors";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://excellencemovement.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Excellence Movement",
    template: "%s · Excellence Movement",
  },
  description:
    "Creating an excellent path to greatness through the help of God. Tutorials, resources, and community for students and tutors.",
  applicationName: "Excellence Movement",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Excellence Movement",
  },
  openGraph: {
    type: "website",
    siteName: "Excellence Movement",
    title: "Excellence Movement",
    description: "Creating an excellent path to greatness through the help of God.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c14" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  const themeColor = profile?.theme_color ?? DEFAULT_THEME_COLOR;

  return (
    <html
      lang="en"
      className={fontVariables}
      data-theme={themeColor}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>
          {children}
          <Toaster richColors position="top-right" closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
