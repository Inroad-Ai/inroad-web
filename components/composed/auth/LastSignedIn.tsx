"use client";

import { useEffect, useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { readLastUser, type LastUser } from "@/lib/auth-flow";

/** The last person who signed in here, if this browser remembers one. */
export function LastSignedIn() {
  const [last, setLast] = useState<LastUser | null>(null);
  useEffect(() => setLast(readLastUser()), []);

  if (!last) return null;
  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-side p-3">
      <Avatar name={last.name} />
      <div className="min-w-0">
        <p className="text-xs text-ink-muted">Last signed in here</p>
        <p className="truncate text-sm font-sans-semibold text-ink">{last.name}</p>
        {last.goal ? <p className="truncate text-xs text-ink-muted">{last.goal}</p> : null}
      </div>
    </div>
  );
}
