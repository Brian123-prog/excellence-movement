"use client";

import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { NavList } from "@/components/layout/nav-list";
import { ADMIN_LINKS } from "@/lib/nav-links";

export function AdminSidebar({ pendingCount }: { pendingCount: number }) {
  return (
    <aside className="border-border bg-card hidden w-64 shrink-0 flex-col border-r px-4 py-6 lg:flex">
      <Link href="/" className="px-2">
        <Logo variant="full" className="h-8 w-auto" />
      </Link>
      <div className="mt-8">
        <NavList links={ADMIN_LINKS} pendingCount={pendingCount} />
      </div>
    </aside>
  );
}
