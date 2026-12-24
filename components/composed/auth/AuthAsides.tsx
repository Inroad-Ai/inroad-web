"use client";

import { Avatar } from "@/components/ui/Avatar";

import { readLastUser } from "@/lib/auth-flow";
import { useEffect, useState } from "react";
import type { LastUser } from "@/lib/auth-flow";

/** Right-hand panel of the login screen: the last person who signed in here, if this browser remembers one. */
export function LoginAside() {
  const [last, setLast] = useState<LastUser | null>(null);
  useEffect(() => setLast(readLastUser()), []);

  if (!last) {
    return (
      <div>
        <h2 className="font-display text-xl text-ink">Pick up where you left off</h2>
        <p className="mt-3 text-sm text-ink-muted">
          Your notes, drafts and research are saved. Sign in and they are waiting.
        </p>
      </div>
    );
  }
  return (
    <div>
      <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
        Last signed in here
      </p>
      <div className="mt-4 flex items-center gap-3 rounded-md border border-line bg-paper p-4">
        <Avatar name={last.name} size="lg" />
        <div className="min-w-0">
          <p className="text-base font-sans-semibold text-ink">{last.name}</p>
          {last.goal ? <p className="mt-0.5 text-sm text-ink-muted">{last.goal}</p> : null}
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  [
    "Create your account",
    "Use an email and password, or Google. We email one link to confirm your address.",
  ],
  ["You tell us about you", "Four short steps. We show what we found and where it came from."],
  ["You pick a path", "Find a role, find customers, explore, or meet people."],
];

export function SignupAside() {
  return (
    <div>
      <h2 className="font-display text-xl text-ink">What happens next</h2>
      <ol className="mt-5 grid gap-5">
        {STEPS.map(([title, body], index) => (
          <li key={title} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line-strong font-mono text-xs text-ink">
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-sans-semibold text-ink">{title}</p>
              <p className="mt-1 text-sm text-ink-muted">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
