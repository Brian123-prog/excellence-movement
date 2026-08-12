"use client";

import { useState, useTransition } from "react";
import { Mail, Phone, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { approveUser, rejectUser } from "@/lib/actions/user-approval";
import type { PendingProfileRow } from "@/lib/types/admin";

export function ApprovalRow({
  profile,
  departmentName,
}: {
  profile: PendingProfileRow;
  departmentName?: string;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleApprove() {
    setError(null);
    startTransition(async () => {
      const result = await approveUser(profile.id);
      if (result.error) setError(result.error);
    });
  }

  function handleReject() {
    if (!reason.trim()) {
      setError("A reason is required so the applicant knows why.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await rejectUser(profile.id, reason.trim());
      if (result.error) setError(result.error);
    });
  }

  return (
    <div className="border-border bg-card rounded-xl border p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold">{profile.full_name}</p>
            <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium capitalize">
              {profile.role}
            </span>
          </div>
          <div className="text-muted-foreground mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <span className="flex items-center gap-1.5">
              <Mail size={12} /> {profile.email}
            </span>
            {profile.phone && (
              <span className="flex items-center gap-1.5">
                <Phone size={12} /> {profile.phone}
              </span>
            )}
          </div>
          <p className="text-muted-foreground mt-1 text-xs">
            {departmentName ?? "No department"}
            {profile.level ? ` · ${profile.level} Level` : ""} · Applied{" "}
            {new Date(profile.created_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        {!rejecting && (
          <div className="flex shrink-0 gap-2">
            <Button size="sm" onClick={handleApprove} disabled={isPending}>
              <Check size={14} /> Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRejecting(true)}
              disabled={isPending}
            >
              <X size={14} /> Reject
            </Button>
          </div>
        )}
      </div>

      {rejecting && (
        <div className="border-border mt-4 flex flex-col gap-2 border-t pt-4">
          <label className="text-muted-foreground text-xs">Reason for rejection</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="e.g. Could not verify department affiliation"
            className="border-border bg-background w-full rounded-lg border px-3 py-2 text-sm outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setRejecting(false);
                setReason("");
                setError(null);
              }}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button size="sm" variant="danger" onClick={handleReject} disabled={isPending}>
              Confirm reject
            </Button>
          </div>
        </div>
      )}

      {error && <p className="text-destructive mt-3 text-xs">{error}</p>}
    </div>
  );
}
