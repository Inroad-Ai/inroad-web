"use client";

import { useCallback, useEffect, useState } from "react";

import { usePathname, useRouter } from "next/navigation";

const RETRY_TIME = 1400;

/** Takes `?state=` out of the address, so the normal page shows. */
export function useLeaveState(): () => void {
  const router = useRouter();
  const path = usePathname();
  return useCallback(() => {
    const query = new URLSearchParams(window.location.search);
    query.delete("state");
    const rest = query.toString();
    router.replace(rest ? `${path}?${rest}` : path);
  }, [router, path]);
}

/**
 * Which face of the page to draw. `view` is "ready", "empty", "load", "fail" or any other state
 * from the address. `retry` shows the loading face for a moment and then the real page.
 */
export function usePageState(state: string): {
  view: string;
  retry: () => void;
  leave: () => void;
} {
  const leave = useLeaveState();
  const [retrying, setRetrying] = useState(false);
  if (retrying && !state) setRetrying(false);

  useEffect(() => {
    if (!retrying) return;
    const timer = window.setTimeout(leave, RETRY_TIME);
    return () => window.clearTimeout(timer);
  }, [retrying, leave]);

  const retry = useCallback(() => setRetrying(true), []);
  const view = retrying ? "load" : state || "ready";
  return { view, retry, leave };
}
