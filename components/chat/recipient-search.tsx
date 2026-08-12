"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { startConversation } from "@/lib/actions/chat";
import type { RecipientOption } from "@/lib/types/chat";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function RecipientSearch({ recipients }: { recipients: RecipientOption[] }) {
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? recipients.filter((r) => r.full_name.toLowerCase().includes(query.trim().toLowerCase()))
    : recipients;

  return (
    <div>
      <div className="relative mt-6">
        <Search
          size={16}
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name…"
          className="border-border bg-card w-full rounded-xl border py-2.5 pr-4 pl-10 text-sm outline-none"
        />
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {filtered.length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">
            {recipients.length === 0 ? "No one available to message yet." : "No match found."}
          </p>
        ) : (
          filtered.map((r) => (
            <form key={r.id} action={startConversation.bind(null, r.id)}>
              <button
                type="submit"
                className="border-border bg-card hover:border-primary/40 flex w-full items-center gap-3 rounded-xl border p-4 text-left shadow-sm transition-colors"
              >
                <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                  {initials(r.full_name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{r.full_name}</p>
                  <p className="text-muted-foreground text-xs capitalize">{r.role}</p>
                </div>
              </button>
            </form>
          ))
        )}
      </div>
    </div>
  );
}
