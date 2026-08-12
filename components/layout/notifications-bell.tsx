"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { markNotificationRead, markAllNotificationsRead } from "@/lib/actions/notifications";
import type { NotificationRow } from "@/lib/types/dashboard";

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function NotificationsBell({
  notifications,
  unreadCount,
}: {
  notifications: NotificationRow[];
  unreadCount: number;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => setOpen((v) => !v)}
        className="hover:bg-muted relative flex h-9 w-9 items-center justify-center rounded-lg"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="bg-destructive absolute top-1.5 right-1.5 h-2 w-2 rounded-full" />
        )}
      </button>

      {open && (
        <div className="border-border bg-card absolute right-0 z-50 mt-2 w-80 rounded-xl border shadow-lg">
          <div className="border-border flex items-center justify-between border-b px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {unreadCount > 0 && (
              <form action={markAllNotificationsRead}>
                <button
                  type="submit"
                  className="text-primary flex items-center gap-1 text-xs font-medium"
                >
                  <Check size={12} /> Mark all read
                </button>
              </form>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-muted-foreground px-4 py-8 text-center text-sm">
                No notifications yet.
              </p>
            ) : (
              notifications.map((n) => (
                <NotificationItem key={n.id} notification={n} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function NotificationItem({ notification }: { notification: NotificationRow }) {
  const content = (
    <div
      className={cn(
        "border-border hover:bg-muted/60 flex gap-3 border-b px-4 py-3 last:border-b-0",
        !notification.read_at && "bg-primary/5",
      )}
    >
      <span
        className={cn(
          "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
          notification.read_at ? "bg-transparent" : "bg-primary",
        )}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{notification.title}</p>
        {notification.body && (
          <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">{notification.body}</p>
        )}
        <p className="text-muted-foreground/70 mt-1 text-[11px]">
          {timeAgo(notification.created_at)}
        </p>
      </div>
    </div>
  );

  if (!notification.read_at) {
    return (
      <form action={markNotificationRead.bind(null, notification.id)}>
        <button type="submit" className="block w-full text-left">
          {content}
        </button>
      </form>
    );
  }

  return notification.link ? <Link href={notification.link}>{content}</Link> : content;
}
