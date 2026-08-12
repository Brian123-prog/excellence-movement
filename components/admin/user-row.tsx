"use client";

import { useState, useTransition } from "react";
import { Ban, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { approveUser, suspendUser, deleteUser } from "@/lib/actions/user-approval";
import type { AdminUserRow } from "@/lib/types/admin";

const STATUS_STYLES: Record<string, string> = {
  approved: "bg-success/10 text-success",
  suspended: "bg-warning/10 text-warning",
  rejected: "bg-destructive/10 text-destructive",
};

export function UserRow({ user, isSelf }: { user: AdminUserRow; isSelf: boolean }) {
  const [mode, setMode] = useState<"idle" | "suspending" | "deleting">("idle");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function reset() {
    setMode("idle");
    setReason("");
    setError(null);
  }

  function handleReactivate() {
    setError(null);
    startTransition(async () => {
      const result = await approveUser(user.id);
      if (result.error) setError(result.error);
    });
  }

  function handleSuspend() {
    if (!reason.trim()) {
      setError("A reason is required so the user knows why.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await suspendUser(user.id, reason.trim());
      if (result.error) setError(result.error);
      else reset();
    });
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteUser(user.id);
      if (result.error) setError(result.error);
      else reset();
    });
  }

  return (
    <div className="border-border bg-card rounded-xl border p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{user.full_name}</p>
            <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium capitalize">
              {user.role}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${STATUS_STYLES[user.status] ?? "bg-muted text-muted-foreground"}`}
            >
              {user.status}
            </span>
          </div>
          <p className="text-muted-foreground mt-1 truncate text-xs">{user.email}</p>
        </div>

        {mode === "idle" && !isSelf && (
          <div className="flex shrink-0 gap-2">
            {user.status === "suspended" ? (
              <Button size="sm" variant="secondary" onClick={handleReactivate} disabled={isPending}>
                <RotateCcw size={14} /> Reactivate
              </Button>
            ) : (
              user.status === "approved" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setMode("suspending")}
                  disabled={isPending}
                >
                  <Ban size={14} /> Suspend
                </Button>
              )
            )}
            <Button
              size="sm"
              variant="danger"
              onClick={() => setMode("deleting")}
              disabled={isPending}
            >
              <Trash2 size={14} /> Delete
            </Button>
          </div>
        )}
        {isSelf && <span className="text-muted-foreground shrink-0 text-xs">This is you</span>}
      </div>

      {mode === "suspending" && (
        <div className="border-border mt-4 flex flex-col gap-2 border-t pt-4">
          <label className="text-muted-foreground text-xs">Reason for suspension</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="e.g. Reported for inappropriate community posts"
            className="border-border bg-background w-full rounded-lg border px-3 py-2 text-sm outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={reset} disabled={isPending}>
              Cancel
            </Button>
            <Button size="sm" variant="danger" onClick={handleSuspend} disabled={isPending}>
              Confirm suspend
            </Button>
          </div>
        </div>
      )}

      {mode === "deleting" && (
        <div className="border-border mt-4 flex flex-col gap-2 border-t pt-4">
          <p className="text-sm">
            Permanently delete <span className="font-semibold">{user.full_name}</span>&rsquo;s
            account? This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={reset} disabled={isPending}>
              Cancel
            </Button>
            <Button size="sm" variant="danger" onClick={handleDelete} disabled={isPending}>
              Confirm delete
            </Button>
          </div>
        </div>
      )}

      {error && <p className="text-destructive mt-3 text-xs">{error}</p>}
    </div>
  );
}
