"use client";

import { Avatar } from "@/components/ui/Avatar";

import { readLastUser } from "@/lib/auth-flow";
import { useEffect, useState } from "react";
import type { LastUser } from "@/lib/auth-flow";
import type { JourneyId } from "@/lib/api-client/pending-paths";

import { AuthExample } from "./AuthExample";

/** Right-hand panel of the login screen: the last person who signed in here, if this browser remembers one. */
export function LoginAside() {
  const [last, setLast] = useState<LastUser | null>(null);
  useEffect(() => setLast(readLastUser()), []);

  if (!last) return <AuthExample />;
  return (
    <div>
      <p className="text-sm font-sans-semibold text-ink-muted">Last signed in here</p>
      <div className="mt-4 flex items-center gap-3 rounded-card border border-line bg-paper p-4">
        <Avatar name={last.name} size="lg" />
        <div className="min-w-0">
          <p className="text-base font-sans-semibold text-ink">{last.name}</p>
          {last.goal ? <p className="mt-0.5 text-sm text-ink-muted">{last.goal}</p> : null}
        </div>
      </div>
    </div>
  );
}

export function SignupAside({ path }: { path?: JourneyId | null }) {
  return <AuthExample initial={path && path !== "general" ? path : "founder"} />;
}
