"use client";

import * as React from "react";
import { LogOut } from "lucide-react";
import { NotificationsBell } from "@/components/layout/notifications-bell";
import { MobileNav } from "@/components/layout/mobile-nav";
import { logoutAction } from "@/app/(auth)/actions";
import type { NotificationRow } from "@/lib/types/dashboard";
import type { NavLink } from "@/lib/nav-links";

export function DashboardTopbar({
  fullName,
  role,
  notifications,
  unreadCount,
  links,
  pendingCount,
}: {
  fullName: string;
  role: string;
  notifications: NotificationRow[];
  unreadCount: number;
  links: NavLink[];
  pendingCount?: number;
}) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const initials = fullName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="border-border bg-card/80 em-glass sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b px-4 sm:px-6">
      <MobileNav links={links} pendingCount={pendingCount} />

      <div className="ml-auto flex items-center gap-2">
        <NotificationsBell notifications={notifications} unreadCount={unreadCount} />

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="hover:bg-muted flex items-center gap-2 rounded-lg py-1.5 pr-2 pl-1.5"
          >
            <span className="em-gradient-bg flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white">
              {initials}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-sm leading-tight font-medium">{fullName}</span>
              <span className="text-muted-foreground block text-xs leading-tight capitalize">
                {role}
              </span>
            </span>
          </button>

          {menuOpen && (
            <div className="border-border bg-card absolute right-0 z-50 mt-2 w-44 rounded-xl border p-1 shadow-lg">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="hover:bg-muted flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
                >
                  <LogOut size={14} /> Sign out
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
