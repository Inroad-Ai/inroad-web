"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { fetchResearchStatus, startResearchBatch } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { SESSION_EXPIRED } from "@/lib/companies";
import { progressFromStatus, type ResearchProgress } from "@/lib/fit";

const POLL_MS = 3000;
const MAX_BATCH = 20;

/** Starts research on chosen companies and follows each one until it ends. */
export function useBatchResearch(onFinished: () => void) {
  const [progress, setProgress] = useState<Record<string, ResearchProgress>>({});
  const [error, setError] = useState("");
  const active = useRef(new Set<string>());
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  const poll = useCallback(async () => {
    const token = await ensureValidAccessToken();
    if (!token) return;
    const domains = [...active.current];
    const results = await Promise.all(
      domains.map(async (domain) => {
        try {
          return [domain, progressFromStatus(await fetchResearchStatus(domain, token))] as const;
        } catch {
          return [domain, "running"] as const;
        }
      }),
    );
    const ended = results.filter(([, state]) => state !== "running");
    if (ended.length === 0) return;
    for (const [domain] of ended) active.current.delete(domain);
    setProgress((current) => ({ ...current, ...Object.fromEntries(ended) }));
    onFinishedRef.current();
  }, []);

  const [following, setFollowing] = useState(false);
  useEffect(() => {
    if (!following) return;
    const timer = setInterval(() => {
      if (active.current.size === 0) setFollowing(false);
      else void poll();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [following, poll]);

  const start = useCallback(async (domains: string[]) => {
    const unique = [...new Set(domains)].slice(0, MAX_BATCH);
    if (unique.length === 0) return;
    const token = await ensureValidAccessToken();
    if (!token) {
      setError(SESSION_EXPIRED);
      return;
    }
    setError("");
    setProgress((current) => ({
      ...current,
      ...Object.fromEntries(unique.map((domain) => [domain, "running" as const])),
    }));
    try {
      const result = await startResearchBatch(unique, token);
      const skipped = new Set(result.skipped ?? []);
      for (const domain of unique) {
        if (skipped.has(domain)) setProgress((c) => ({ ...c, [domain]: "failed" }));
        else active.current.add(domain);
      }
      setFollowing(active.current.size > 0);
    } catch (err) {
      setProgress((current) => ({
        ...current,
        ...Object.fromEntries(unique.map((domain) => [domain, "failed" as const])),
      }));
      setError(err instanceof Error ? err.message : "Could not start research.");
    }
  }, []);

  return { progress, error, start, maxBatch: MAX_BATCH };
}
