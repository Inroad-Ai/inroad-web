"use client";

import { useEffect, useRef, useState } from "react";

import type { Profile } from "@/lib/api-client/client";
import {
  addFoundLink,
  decideProfileFound,
  fetchProfileFound,
  refreshProfileFound,
} from "@/lib/api-client/profile-found";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { useLive } from "@/lib/data/use-live";

const POLL_MS = 2500;

/** What the lookup found, and the things a person can do with it. */
export function useProfileFound(onSaved: (profile: Profile) => void) {
  const state = useLive(fetchProfileFound, "profile-found");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Answered rows leave at once, without waiting for the reload.
  const [answered, setAnswered] = useState<ReadonlySet<string>>(new Set());
  const { reload } = state;
  const status = state.status === "ready" ? state.data.status : null;

  async function run(action: (token: string) => Promise<void>): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      await action(await requireAccessToken());
      reload();
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That did not work. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const look = () => run(async (token) => void (await refreshProfileFound(token)));

  const addLink = (url: string) => run(async (token) => void (await addFoundLink(url, token)));

  const decide = (decision: { accept?: string[]; dismiss?: string[] }) =>
    run(async (token) => {
      const result = await decideProfileFound(decision, token);
      const ids = [...(decision.accept ?? []), ...(decision.dismiss ?? [])];
      setAnswered((before) => new Set([...before, ...ids]));
      if (decision.accept?.length) onSaved(result.profile);
    });

  // The first visit looks on its own; after that the person asks.
  const started = useRef(false);
  useEffect(() => {
    if (status !== "never" || started.current) return;
    started.current = true;
    void look();
    // `look` is recreated each render; the ref keeps this to one run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    if (status !== "pending") return;
    const timer = setInterval(reload, POLL_MS);
    return () => clearInterval(timer);
  }, [status, reload]);

  return {
    loading: state.status === "loading",
    loadError: state.status === "error" ? state.message : null,
    status,
    items:
      state.status === "ready"
        ? (state.data.suggestions ?? []).filter((item) => !answered.has(item.id))
        : [],
    busy,
    error,
    look,
    addLink,
    decide,
    reload,
  };
}
