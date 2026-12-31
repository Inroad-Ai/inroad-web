"use client";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { useNow, useProjects } from "@/components/composed/journeys/projects/useProjects";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { useSettings } from "@/hooks/useSettings";
import type { WorkItem } from "@/lib/api-client/client";
import { useMatch } from "@/lib/data/match";
import { progressOf } from "@/lib/projects/projects";
import { lastRunText } from "@/lib/work/history";

import { NothingRunning } from "./NothingRunning";

/** The job search step by step, projects at work, and when the daily run is due. */
export function LiveJob({ idle, finished }: { idle: boolean; finished: WorkItem[] }) {
  const match = useMatch();
  const { projects } = useProjects();
  const now = useNow();
  const { settings } = useSettings();
  const searching = match.status === "ready" && match.data.state === "running";
  const running = projects.filter((p) => progressOf(p, now).status === "running");

  return (
    <div className="grid gap-4 empty:hidden">
      {match.status === "ready" && match.data.state === "running" ? (
        <LiveSteps
          title="Finding jobs that fit you"
          steps={(match.data.steps ?? []).map((s) => ({ ...s, detail: s.detail ?? null }))}
          working
        />
      ) : null}
      {running.length > 0 ? (
        <Panel title="Projects running">
          <ul className="grid gap-1 text-sm">
            {running.map((p) => (
              <li key={p.id}>
                <TextLink href={`/projects/${p.id}`}>{p.name}</TextLink>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      {idle && !searching && running.length === 0 ? (
        <NothingRunning>{lastRunText(finished)}</NothingRunning>
      ) : null}
      {settings?.routine.enabled ? (
        <Panel title="Next run">
          <p className="text-sm text-ink">
            Drafts are written each day at {String(settings.routine.hour).padStart(2, "0")}:00.{" "}
            <TextLink href="/settings#routine">Change</TextLink>
          </p>
        </Panel>
      ) : null}
    </div>
  );
}
