"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { fetchReadiness, type Readiness } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { dataSource } from "@/lib/data/flags";
import { readNudgeMemory, shouldShowNudge, writeNudgeMemory } from "@/lib/journeys/readiness-nudge";
import { useGoals } from "@/lib/workspace/goals";

import { LEVEL_LABEL } from "./ReadinessCard";

const AUTO_HIDE_MS = 15_000;

/** The profile-strength banner at the top of any page, for a live job search.
 * How often it shows is lib/journeys/readiness-nudge.ts. Not on the profile
 * page, which holds the questions themselves. */
export function ReadinessNotice() {
  const path = usePathname();
  const { active } = useGoals();
  const goalId =
    dataSource("companies") === "live" && active?.journey === "job_seeker" ? active.id : null;
  const onProfile = path?.startsWith("/profile") ?? false;
  const [shown, setShown] = useState<Readiness | null>(null);
  const [held, setHeld] = useState(false);
  // Once up, the banner stays across page changes until it times out or is
  // dismissed; a page change only looks again when none is showing.
  const showing = useRef(false);
  showing.current = shown !== null;

  useEffect(() => {
    if (!goalId || onProfile) {
      setShown(null);
      return;
    }
    if (showing.current) return;
    const controller = new AbortController();
    (async () => {
      try {
        const token = await requireAccessToken();
        const readiness = await fetchReadiness(goalId, token, controller.signal);
        // A cancelled run must not record a showing nobody saw.
        if (controller.signal.aborted) return;
        const memory = readNudgeMemory(goalId);
        const now = Date.now();
        if (!shouldShowNudge(readiness.level, memory, now)) return;
        writeNudgeMemory(goalId, { ...memory, shownAt: now });
        setShown(readiness);
      } catch {
        // Off, no profile yet, or unreachable: the banner is optional.
      }
    })();
    return () => controller.abort();
  }, [goalId, onProfile, path]);

  // Hides on its own, unless the person is reading or using it. Not a
  // dismissal: the usual gap before the next showing applies.
  useEffect(() => {
    // Hover and focus end without mouseleave or blur when a click removes the banner.
    if (!shown) {
      setHeld(false);
      return;
    }
    if (held) return;
    const timer = window.setTimeout(() => setShown(null), AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [shown, held]);

  if (!shown || !goalId) return null;

  function dismiss() {
    if (goalId) writeNudgeMemory(goalId, { ...readNudgeMemory(goalId), dismissedAt: Date.now() });
    setShown(null);
  }

  return (
    <section
      aria-label="Profile strength"
      role="status"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="mb-5 rounded-md border border-signal-amber bg-signal-amber-subtle px-4 py-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-sans-semibold text-ink">
            {shown.ready_to_search
              ? "Your search can find better fits"
              : "Your first matches are a starting point"}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Profile strength: {LEVEL_LABEL[shown.level]} ({shown.score}/100). A few quick answers on
            your profile sharpen every match.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button href="/profile" size="sm">
            Improve profile
          </Button>
          <Button size="sm" variant="ghost" onClick={dismiss}>
            Not now
          </Button>
        </div>
      </div>
      <ProgressBar value={shown.score / 100} label="Profile strength" className="mt-3" />
    </section>
  );
}
