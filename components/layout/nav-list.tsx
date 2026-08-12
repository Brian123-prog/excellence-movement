"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import type { NavLink } from "@/lib/nav-links";

export function NavList({
  links,
  pendingCount,
  onNavigate,
}: {
  links: NavLink[];
  pendingCount?: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.soon ? "#" : link.href}
            aria-disabled={link.soon}
            onClick={link.soon ? undefined : onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              link.soon && "text-muted-foreground/50 pointer-events-none",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <link.icon size={18} />
            {link.label}
            {link.href === "/admin/approvals" && !!pendingCount && pendingCount > 0 && (
              <span className="bg-primary ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {pendingCount}
              </span>
            )}
            {link.soon && (
              <span className="border-border text-muted-foreground ml-auto rounded-full border px-1.5 py-0.5 text-[10px]">
                Soon
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
