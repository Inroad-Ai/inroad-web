"use client";

import { createContext, useContext, useEffect, useMemo, useRef } from "react";

import {
  announceNotificationsChanged,
  useUnreadNotifications,
} from "@/hooks/useUnreadNotifications";
import { useGoals } from "@/lib/workspace/goals";

import { useLiveReview } from "./review";
import { refresh } from "./use-live";

export interface NeedsYouCount {
  /** Drafts written and waiting to be read. */
  drafts: number;
  /** New opportunities not looked at yet. Only a job search has them. */
  news: number;
  total: number;
}

/** The one count of what waits for the person. The shell holds it, so the menu, Home and
 * Notifications can never show different numbers. */
export const NeedsYouContext = createContext<NeedsYouCount>({ drafts: 0, news: 0, total: 0 });

export const useNeedsYou = (): NeedsYouCount => useContext(NeedsYouContext);

/** For the shell alone: reads the count, and reads it again on every page opened. */
export function useNeedsYouSource(path: string): NeedsYouCount {
  const { journey } = useGoals();
  const drafts = useLiveReview().items.length;
  const unread = useUnreadNotifications();
  const news = journey === "job_seeker" ? unread : 0;
  // The first page has just read both.
  const read = useRef(path);
  useEffect(() => {
    if (read.current === path) return;
    read.current = path;
    refresh("review");
    announceNotificationsChanged();
  }, [path]);
  return useMemo(() => ({ drafts, news, total: drafts + news }), [drafts, news]);
}
