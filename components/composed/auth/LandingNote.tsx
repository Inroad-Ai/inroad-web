"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { JourneyId } from "@/lib/api-client/pending-paths";
import { landingHomeHref, readLandingPath, readLandingText } from "@/lib/journeys/landing-path";
import { JOURNEYS } from "@/lib/journeys/suggest";

/** Shows what the visitor typed on the home page, so they see it was not lost. */
export function LandingNote({ path, kept = false }: { path?: JourneyId | null; kept?: boolean }) {
  const [text, setText] = useState("");
  const [goal, setGoal] = useState<JourneyId | null>(null);
  useEffect(() => {
    setText(readLandingText(path));
    setGoal(path ?? readLandingPath());
  }, [path]);

  if (text) {
    return (
      <p className="rounded-card bg-accent-subtle p-4 text-sm text-ink">
        {kept ? "Your request is kept: " : "We start with: "}
        <strong className="break-words">{text}</strong>
        {kept ? null : (
          <Link
            href={goal ? landingHomeHref(goal) : "/"}
            className="ml-2 text-accent underline underline-offset-4"
          >
            Change
          </Link>
        )}
      </p>
    );
  }
  if (!path || kept) return null;
  return (
    <p className="text-sm text-ink-muted">
      Starting as: <strong className="text-ink">{JOURNEYS[path].name}</strong>
    </p>
  );
}
