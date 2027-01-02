"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/Icons";
import { pushWhenHidden, requestPushPermission } from "@/hooks/useBackgroundPush";
import { useFinishedFeed } from "@/hooks/useFinishedFeed";
import { getChimeChoice, playChime, setChimeChoice } from "@/lib/sound/chime";
import { workHref, workResult, workTitle } from "@/lib/work/work";

/** 30 s matches the OS notification dwell on most platforms. */
const AUTO_HIDE_MS = 30_000;

function secondsAgo(iso: string | null | undefined): string {
  if (!iso) return "just now";
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 5) return "just now";
  if (s < 60) return `${s} seconds ago`;
  const m = Math.floor(s / 60);
  if (m === 1) return "a minute ago";
  if (m < 60) return `${m} minutes ago`;
  return "over an hour ago";
}

export function FinishRibbon({ goalId }: { goalId: string | undefined }) {
  const { events, dismiss } = useFinishedFeed(goalId);
  const fired = useRef<Set<string>>(new Set());
  const [askChime, setAskChime] = useState(false);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    // Only a browser has the stored choice; this keeps the first render stable on the server.
    if (getChimeChoice() === null) setAskChime(true);
  }, []);

  useEffect(() => {
    for (const event of events) {
      if (fired.current.has(event.key)) continue;
      fired.current.add(event.key);
      playChime();
      pushWhenHidden(workResult(event.item), workTitle(event.item), workHref(event.item));
    }
  }, [events]);

  useEffect(() => {
    if (events.length === 0) return;
    const timers = events.map((event) => window.setTimeout(() => dismiss(event.key), AUTO_HIDE_MS));
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [events, dismiss]);

  if (events.length === 0) return null;

  const onYes = async () => {
    setChimeChoice("on");
    setAskChime(false);
    await requestPushPermission();
    playChime();
  };
  const onNo = () => {
    setChimeChoice("off");
    setAskChime(false);
  };

  return (
    <div role="status" aria-live="polite" className="mb-5 space-y-2">
      <AnimatePresence initial={false}>
        {events.map((event, index) => {
          const href = workHref(event.item);
          return (
            <motion.div
              key={event.key}
              initial={still ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={still ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="overflow-hidden rounded-card border border-line bg-surface shadow-sm"
            >
              <div className="flex items-stretch">
                <div className="w-1 shrink-0 bg-accent" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3 p-3 sm:p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-sans-semibold text-ink">{workResult(event.item)}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {workTitle(event.item)}
                      <span className="mx-1">·</span>
                      {secondsAgo(event.item.finished_at)}
                    </p>
                    {index === 0 && askChime ? (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span>Chime when results finish?</span>
                        <Button size="xs" onClick={() => void onYes()}>
                          Yes
                        </Button>
                        <Button size="xs" variant="quiet" onClick={onNo}>
                          No
                        </Button>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {href ? (
                      <Button
                        size="sm"
                        variant="quiet"
                        href={href}
                        onClick={() => dismiss(event.key)}
                      >
                        Open
                      </Button>
                    ) : null}
                    <IconButton label="Hide" onClick={() => dismiss(event.key)}>
                      <CloseIcon />
                    </IconButton>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
