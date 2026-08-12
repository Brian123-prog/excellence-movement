"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Drawer } from "vaul";
import { Logo } from "@/components/shared/logo";
import { NavList } from "@/components/layout/nav-list";
import type { NavLink } from "@/lib/nav-links";

export function MobileNav({
  links,
  pendingCount,
}: {
  links: NavLink[];
  pendingCount?: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer.Root open={open} onOpenChange={setOpen} direction="left">
      <Drawer.Trigger asChild>
        <button
          type="button"
          aria-label="Open navigation menu"
          className="text-muted-foreground hover:bg-muted -ml-2 flex h-9 w-9 items-center justify-center rounded-lg lg:hidden"
        >
          <Menu size={20} />
        </button>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Drawer.Content className="bg-card fixed top-0 bottom-0 left-0 z-50 flex h-full w-72 flex-col px-4 py-6 outline-none">
          <Drawer.Title className="sr-only">Navigation</Drawer.Title>
          <div className="flex items-center justify-between px-2">
            <Link href="/" className="min-w-0">
              <Logo variant="full" className="h-8 w-auto" />
            </Link>
            <Drawer.Close asChild>
              <button
                type="button"
                aria-label="Close navigation menu"
                className="text-muted-foreground hover:bg-muted flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              >
                <X size={18} />
              </button>
            </Drawer.Close>
          </div>
          <div className="mt-8 overflow-y-auto">
            <NavList links={links} pendingCount={pendingCount} onNavigate={() => setOpen(false)} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
