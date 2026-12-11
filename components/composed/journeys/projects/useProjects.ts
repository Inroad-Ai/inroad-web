"use client";

import { useCallback, useEffect, useState } from "react";

import { newProject, type Project } from "@/lib/projects/projects";
import { useUserState } from "@/lib/workspace/store";
import type { JourneyKey } from "@/lib/workspace/types";

const NO_PROJECTS: Project[] = [];

export function useProjects() {
  const [projects, setProjects] = useUserState<Project[]>("projects", NO_PROJECTS);

  const add = useCallback(
    (sentence: string, journey: JourneyKey): Project => {
      const project = newProject(sentence, journey, Date.now());
      setProjects((prev) => [project, ...prev]);
      return project;
    },
    [setProjects],
  );

  const patch = useCallback(
    (id: string, change: Partial<Project>) =>
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...change } : p))),
    [setProjects],
  );

  const pause = useCallback(
    (p: Project) => patch(p.id, { paused: true, pausedAt: Date.now() }),
    [patch],
  );

  const resume = useCallback(
    (p: Project) =>
      patch(p.id, {
        paused: false,
        pausedAt: null,
        pausedTotalMs: p.pausedTotalMs + (p.pausedAt ? Date.now() - p.pausedAt : 0),
      }),
    [patch],
  );

  const remove = useCallback(
    (id: string) => setProjects((prev) => prev.filter((p) => p.id !== id)),
    [setProjects],
  );

  return { projects, add, patch, pause, resume, remove };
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
