"use client";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { useNow, useProjects } from "@/components/composed/journeys/projects/useProjects";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { useSettings } from "@/hooks/useSettings";
import { useMatch } from "@/lib/data/match";
import { progressOf } from "@/lib/projects/projects";
import { useResearchRuns } from "@/lib/research-runs";

import { NothingRunning } from "./NothingRunning";

export function LiveJob() {
  const match = useMatch();
  const { runs } = useResearchRuns();
  const { projects } = useProjects();
  const now = useNow();
  const { settings } = useSettings();
  const searching = match.status === "ready" && match.data.state === "running";
  const reading = runs.filter((run) => run.state === "pending");
  const running = projects.filter((p) => progressOf(p, now).status === "running");
  const idle = !searching && reading.length === 0 && running.length === 0;

  return (
    <div className="grid max-w-3xl gap-4">
      {match.status === "ready" && match.data.state === "running" ? (
        <LiveSteps
          title="Finding companies that fit you"
          steps={(match.data.steps ?? []).map((s) => ({ ...s, detail: s.detail ?? null }))}
          working
        />
      ) : null}
      {reading.length > 0 ? (
        <Panel title="Reading companies">
          <ul className="grid gap-1 text-sm text-ink">
            {reading.map((run) => (
              <li key={run.id}>{run.domain}</li>
            ))}
          </ul>
        </Panel>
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
      {idle ? <NothingRunning /> : null}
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
