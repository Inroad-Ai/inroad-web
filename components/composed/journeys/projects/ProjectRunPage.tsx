"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { progressOf, runAction, STATUS_LABEL, type StepState } from "@/lib/projects/projects";

import { STATUS_TONE } from "./ProjectsPage";
import { RouteLine } from "./RouteLine";
import { useNow, useProjects } from "./useProjects";

const STATE_ICON: Record<StepState, string> = {
  done: "check",
  running: "clock",
  waiting: "eye",
  pending: "dots",
};

function RunBody() {
  const { id } = useParams<{ id: string }>();
  const now = useNow();
  const router = useRouter();
  const { projects, pause, resume, approve, retry } = useProjects();
  const project = projects.find((p) => p.id === id || p.clientId === id);

  if (!project) {
    return (
      <EmptyBlock
        title="We could not find that project"
        action={
          <Button href="/projects" variant="quiet" size="sm">
            Back to projects
          </Button>
        }
      >
        It may have been removed.
      </EmptyBlock>
    );
  }

  const progress = progressOf(project, now);
  const live = project.live;
  const companies = live?.companies ?? [];
  const counts = {
    companies: companies.length,
    people: companies.filter((c) => c.has_contact).length,
    drafts: companies.filter((c) => c.drafted).length,
  };
  const waiting = progress.status === "waiting";
  const action = runAction(progress.status, project.paused);
  const stoppedNote = progress.status === "failed" ? live?.note : null;

  return (
    <div>
      <PageTitle
        title={project.name}
        sub={project.sentence}
        actions={
          action === "retry" ? (
            <Button
              size="sm"
              onClick={() =>
                void retry(project).then((next) => next && router.push(`/projects/${next}`))
              }
            >
              Try again
            </Button>
          ) : action === "resume" ? (
            <Button size="sm" onClick={() => resume(project)}>
              Resume
            </Button>
          ) : action === "pause" ? (
            <Button size="sm" variant="quiet" onClick={() => pause(project)}>
              Pause
            </Button>
          ) : null
        }
      />
      <div className={`flex items-center gap-3 ${stoppedNote ? "mb-3" : "mb-6"}`}>
        <Badge tone={STATUS_TONE[progress.status]} dot>
          {STATUS_LABEL[progress.status]}
        </Badge>
        <div className="max-w-sm flex-1">
          <RouteLine progress={progress} />
        </div>
      </div>

      {stoppedNote ? (
        <p role="status" className="mb-6 text-sm text-ink">
          {stoppedNote}
        </p>
      ) : null}

      {waiting ? (
        <section className="mb-8 animate-fade-in rounded-md border border-signal-amber/50 bg-signal-amber-subtle p-4">
          <h2 className="font-sans-semibold text-ink">Waiting for you</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {counts.drafts} drafts are ready in Review. Nothing is sent until you press Send there.
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={() => approve(project)}>
              Approve drafts
            </Button>
            <Button size="sm" variant="quiet" href="/messages">
              Open Review
            </Button>
          </div>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>
          <h2 className="font-display text-xl text-ink">Steps</h2>
          <ol className="mt-3 divide-y divide-line rounded-md border border-line bg-surface">
            {progress.steps.map(({ step, state }) => (
              <li
                key={step.id}
                className={`flex items-center gap-3 px-4 py-3 text-sm ${
                  state === "pending" ? "text-ink-faint" : "text-ink"
                }`}
              >
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                    state === "done"
                      ? "bg-accent text-on-ink"
                      : state === "running" || state === "waiting"
                        ? "bg-signal-amber-subtle text-amber-ink"
                        : "bg-ink/5 text-ink-faint"
                  }`}
                >
                  <Ic n={STATE_ICON[state]} size="xs" />
                </span>
                <span className="flex-1">{step.label}</span>
                <span className="text-xs text-ink-muted">
                  {state === "done"
                    ? "Done"
                    : state === "running"
                      ? "Working"
                      : state === "waiting"
                        ? "Needs you"
                        : "Next"}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="font-display text-xl text-ink">So far</h2>
          <dl className="mt-3 grid grid-cols-3 gap-3">
            {[
              { k: "Companies", v: counts.companies },
              { k: "People", v: counts.people },
              { k: "Drafts", v: counts.drafts },
            ].map((x) => (
              <div key={x.k} className="rounded-md border border-line bg-surface p-3">
                <dt className="text-xs text-ink-muted">{x.k}</dt>
                <dd className="mt-1 font-display text-2xl text-ink">{x.v}</dd>
              </div>
            ))}
          </dl>
          {live?.note ? <p className="mt-2 text-sm text-ink">{live.note}</p> : null}
          {companies.length ? (
            <ul className="mt-3 divide-y divide-line rounded-md border border-line bg-surface text-sm">
              {companies.map((c) => (
                <li key={c.domain} className="flex items-center gap-2 px-3 py-2">
                  <span className="flex-1 text-ink">{c.name || c.domain}</span>
                  <span className="text-xs text-ink-muted">
                    {c.drafted
                      ? "Draft ready"
                      : c.has_contact
                        ? "Person found"
                        : c.researched
                          ? "Researched"
                          : "Found"}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {!companies.length && (progress.status === "done" || progress.status === "failed") ? (
            <div className="mt-3 rounded-md border border-line p-4 text-sm">
              <p className="text-ink">
                This project found no companies. Try again, or describe what you want in other
                words.
              </p>
              <Button
                size="sm"
                className="mt-3"
                onClick={() =>
                  void retry(project).then((next) => next && router.push(`/projects/${next}`))
                }
              >
                Try again
              </Button>
            </div>
          ) : null}
          {progress.status === "done" && companies.length ? (
            <p role="status" className="mt-4 text-sm text-ink">
              Drafts approved. Send them from{" "}
              <Link href="/messages" className="underline underline-offset-4">
                Review
              </Link>
              .
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}

export function ProjectRunPage() {
  return (
    <Screen>
      <RunBody />
    </Screen>
  );
}
