"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { listProjects, projectAction, startProject } from "@/lib/api-client/client";
import { askGoalId } from "@/lib/ask/live";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { dataSource } from "@/lib/data/flags";
import { fromServer, type ServerProject } from "@/lib/projects/live";
import { newProject, type Project } from "@/lib/projects/projects";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";
import type { JourneyKey } from "@/lib/workspace/types";

const NO_PROJECTS: Project[] = [];
const NO_IDS: Record<string, string> = {};
// Live projects run in inroad-agents; test mode keeps the simulated ones in the browser.
const LIVE = dataSource("ask") === "live";
const REFRESH_MS = 5_000;

export function useProjects() {
  const [stored, setProjects] = useUserState<Project[]>("projects", NO_PROJECTS);
  // Server id -> the id a screen gave the project before the server answered.
  const [clientIds, setClientIds] = useUserState<Record<string, string>>("projects:ids", NO_IDS);
  const [server, setServer] = useState<ServerProject[]>([]);
  const [pending, setPending] = useState<Project[]>([]);
  const { active, goals } = useGoals();

  const refresh = useCallback(async () => {
    const token = await ensureValidAccessToken();
    if (token) setServer(await listProjects(token).catch(() => []));
  }, []);

  const busy = server.some((p) => p.status === "running") || pending.length > 0;
  useEffect(() => {
    if (!LIVE) return;
    void refresh();
    if (!busy) return;
    const id = window.setInterval(() => void refresh(), REFRESH_MS);
    return () => window.clearInterval(id);
  }, [refresh, busy]);

  const live = useMemo(() => {
    const journeyOf = (goalId: string): JourneyKey =>
      goals.find((g) => g.id === goalId)?.journey ?? "job_seeker";
    return [
      ...pending,
      ...server.map((sp) => fromServer(sp, journeyOf(sp.goal_id), clientIds[sp.id])),
    ];
  }, [pending, server, goals, clientIds]);

  const act = useCallback(
    async (p: Project, action: "pause" | "resume" | "approve") => {
      const token = await ensureValidAccessToken();
      if (!token) return;
      await projectAction(p.id, action, token).catch(() => undefined);
      await refresh();
    },
    [refresh],
  );

  const add = useCallback(
    (sentence: string, journey: JourneyKey): Project => {
      const project = newProject(sentence, journey, Date.now());
      if (!LIVE) {
        setProjects((prev) => [project, ...prev]);
        return project;
      }
      setPending((prev) => [project, ...prev]);
      void (async () => {
        const token = await ensureValidAccessToken();
        const goalId = askGoalId(active?.id);
        try {
          if (token && goalId) {
            const created = await startProject(goalId, sentence, token);
            setClientIds((prev) => ({ ...prev, [created.id]: project.id }));
            await refresh();
          }
        } finally {
          setPending((prev) => prev.filter((p) => p.id !== project.id));
        }
      })();
      return project;
    },
    [active, refresh, setClientIds, setProjects],
  );

  const patch = useCallback(
    (id: string, change: Partial<Project>) =>
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...change } : p))),
    [setProjects],
  );

  const pause = useCallback(
    (p: Project) =>
      LIVE ? void act(p, "pause") : patch(p.id, { paused: true, pausedAt: Date.now() }),
    [act, patch],
  );

  const resume = useCallback(
    (p: Project) =>
      LIVE
        ? void act(p, "resume")
        : patch(p.id, {
            paused: false,
            pausedAt: null,
            pausedTotalMs: p.pausedTotalMs + (p.pausedAt ? Date.now() - p.pausedAt : 0),
          }),
    [act, patch],
  );

  /** The person reviewed the drafts. Marks the project done; nothing is sent. */
  const approve = useCallback(
    (p: Project) => (LIVE ? void act(p, "approve") : patch(p.id, { reviewedAt: Date.now() })),
    [act, patch],
  );

  /** Starts a new project with the same words on the same goal; returns its id. */
  const retry = useCallback(
    async (p: Project): Promise<string | null> => {
      const token = await ensureValidAccessToken();
      if (!token || !p.live) return null;
      const created = await startProject(p.live.goal_id, p.sentence, token).catch(() => null);
      await refresh();
      return created?.id ?? null;
    },
    [refresh],
  );

  const remove = useCallback(
    (id: string) => setProjects((prev) => prev.filter((p) => p.id !== id)),
    [setProjects],
  );

  return {
    projects: LIVE ? live : stored,
    add,
    patch,
    pause,
    resume,
    approve,
    retry,
    remove,
    live: LIVE,
  };
}

/** The current time, refreshed every second, for screens that show live progress. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
