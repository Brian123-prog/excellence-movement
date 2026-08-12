import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import type { UserRole, UserStatus } from "@/lib/supabase/database.types";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/register",
  "/pending",
  "/tutors",
  "/faq",
  "/contact",
  "/about",
  "/privacy",
  "/terms",
];

const ROLE_HOME: Record<UserRole, string> = {
  student: "/student",
  tutor: "/tutor",
  admin: "/admin",
};

const ROLE_PREFIX: Record<string, UserRole> = {
  "/student": "student",
  "/tutor": "tutor",
  "/admin": "admin",
};

function isPublicPath(pathname: string) {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  // Individual "meet the tutors" profile pages, etc.
  if (pathname.startsWith("/tutors/")) return true;
  return false;
}

export async function middleware(request: NextRequest) {
  const { response, user, supabase } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    // Signed-in users don't need to see auth screens again.
    if (user && (pathname === "/login" || pathname === "/register")) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role,status")
        .eq("id", user.id)
        .single();
      if (profile?.status === "approved") {
        return NextResponse.redirect(
          new URL(ROLE_HOME[profile.role as UserRole], request.url),
        );
      }
      if (profile && profile.status !== "approved") {
        return NextResponse.redirect(new URL("/pending", request.url));
      }
    }
    return response;
  }

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,status")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const status = profile.status as UserStatus;
  const role = profile.role as UserRole;

  if (status !== "approved") {
    if (pathname === "/pending") return response;
    return NextResponse.redirect(new URL("/pending", request.url));
  }

  const matchedPrefix = Object.keys(ROLE_PREFIX).find((prefix) =>
    pathname.startsWith(prefix),
  );
  if (matchedPrefix && ROLE_PREFIX[matchedPrefix] !== role) {
    return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
  }

  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons|branding|manifest.webmanifest|sw.js).*)"],
};
