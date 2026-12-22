"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { useMatch } from "@/lib/data/match";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { addRemoteAndLookAgain, profileLinkFor } from "./nudge-actions";

export function ProfileNudges() {
  const match = useMatch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (match.status !== "ready" || match.data.state === "running") return null;
  const { nudges } = match.data;
  if (nudges.length === 0) return null;

  async function lookAgain() {
    setBusy(true);
    setError(null);
    try {
      await addRemoteAndLookAgain(await requireAccessToken());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start the search again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Ways to improve your profile"
      className="mb-4 rounded-md border border-line p-4"
    >
      <h2 className="font-sans-semibold text-ink">Add more, and we can find more</h2>
      <ul className="mt-2 divide-y divide-line">
        {nudges.map((nudge) => {
          const link = profileLinkFor(nudge.action);
          return (
            <li key={nudge.action} className="flex items-center justify-between gap-4 py-2">
              <p className="text-sm text-ink">{nudge.text}</p>
              {nudge.action === "add_remote" ? (
                <Button variant="quiet" size="xs" onClick={lookAgain} disabled={busy}>
                  {busy ? "Starting" : "Add Remote and look again"}
                </Button>
              ) : link ? (
                <Link
                  href={link.href}
                  className="shrink-0 text-sm font-sans-semibold text-ink underline underline-offset-4"
                >
                  {link.label}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
