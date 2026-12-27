"use client";

import { useState } from "react";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Notice } from "@/components/ui/Notice";
import {
  SearchAsWideAsItGets,
  actionError,
  findMore,
  searchAgainWith,
  startMeetSearch,
} from "@/lib/data/meet-people";
import {
  detailIntent,
  fewTitle,
  intentFrom,
  progressSteps,
  widenIntent,
} from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

import { BriefDialog, RefineDialog } from "./MeetDialogs";
import { StopSearch } from "./StopSearch";
import type { MeetFrame } from "./useMeetFrame";

const DETAIL_CHIPS = ["Founders", "Engineers", "Designers", "Product managers", "Investors"];

function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

/** The search in one line, with the three things done to it: find more, refine, edit. This is the
 * top of every page of the journey, so the search is never more than a tap away. */
export function GoalBar({ goal, frame }: { goal: Goal; frame: MeetFrame }) {
  const intent = intentFrom(goal.intent);
  const [dialog, setDialog] = useState<"edit" | "refine" | null>(null);
  const [asWide, setAsWide] = useState<string | null>(null);
  const action = useAction();
  const hasRun = frame.run !== null;
  const running = frame.running ? frame.run : null;

  const more = () =>
    action.run(async () => {
      try {
        await findMore(goal.id);
        setAsWide(null);
      } catch (caught) {
        if (caught instanceof SearchAsWideAsItGets) {
          setAsWide(caught.message);
          return;
        }
        throw caught;
      }
    });

  return (
    <section
      aria-label="Your search"
      className="rounded-md border border-line bg-surface px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-60">
          <p className="text-2xs font-sans-medium uppercase tracking-wide text-ink-faint">
            Looking for
          </p>
          <p className="truncate text-sm font-sans-semibold text-ink" title={intent.who}>
            {intent.who}
            {intent.where?.length ? (
              <span className="font-sans text-ink-muted"> · {intent.where.join(", ")}</span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasRun ? (
            <Button
              size="sm"
              loading={action.busy}
              disabled={frame.running}
              onClick={() => void more()}
            >
              Find more people
            </Button>
          ) : null}
          <Button size="sm" variant="quiet" onClick={() => setDialog("refine")}>
            Refine
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDialog("edit")}>
            Edit
          </Button>
        </div>
      </div>
      {asWide ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3 text-sm text-ink">
          <p className="min-w-0 flex-1">{asWide}</p>
          <Button size="xs" variant="quiet" onClick={() => setDialog("edit")}>
            Change who or where
          </Button>
        </div>
      ) : null}
      {action.error ? <Notice className="mt-3">{action.error}</Notice> : null}
      {dialog === "edit" ? (
        <BriefDialog goal={goal} running={running} onClose={() => setDialog(null)} />
      ) : null}
      {dialog === "refine" ? (
        <RefineDialog
          goal={goal}
          options={frame.run?.refine_options ?? []}
          running={running}
          onClose={() => setDialog(null)}
          onEdit={() => setDialog("edit")}
        />
      ) : null}
    </section>
  );
}

function Answer({
  label,
  busy,
  onSubmit,
}: {
  label: string;
  busy: boolean;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState("");
  return (
    <form
      className="mt-3 flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) onSubmit(value);
      }}
    >
      <div className="min-w-[14rem] flex-1">
        <Field label={label}>
          <Input value={value} onChange={(e) => setValue(e.target.value)} maxLength={200} />
        </Field>
      </div>
      <Button type="submit" size="sm" disabled={busy || !value.trim()}>
        Search again
      </Button>
    </form>
  );
}

function Strip({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-line px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Spinner />
        <p role="status" className="font-sans-semibold text-ink">
          {title}
        </p>
        {action ? <div className="ml-auto">{action}</div> : null}
      </div>
      {children}
    </div>
  );
}

/** What the search is doing or needs, in the least space: nothing when all is well. */
export function SearchStatus({ goal, frame }: { goal: Goal; frame: MeetFrame }) {
  const action = useAction();
  const [prompt, setPrompt] = useState<string | null>(null);
  const { run, view } = frame;
  const intent = intentFrom(goal.intent);
  const start = () => action.run(() => startMeetSearch(goal.id));

  if (frame.error) return <Notice>{frame.error}</Notice>;

  if (frame.starting) {
    return (
      <Strip title="Starting your first search">
        <p className="mt-1 text-ink-muted">
          People appear here as they are found, usually within two minutes. You can leave this page.
        </p>
      </Strip>
    );
  }

  if (view === "none") {
    return (
      <div className="rounded-md border border-line px-4 py-4">
        <p className="font-sans-semibold text-ink">Find your first people</p>
        <p className="mt-1 text-sm text-ink-muted">
          We read public pages, such as event speaker lists, team pages and developer profiles.
          Every person comes with the page that names them.
        </p>
        <Button className="mt-3" size="sm" onClick={() => void start()} loading={action.busy}>
          Find people
        </Button>
        {frame.startError ? <Notice className="mt-3">{frame.startError}</Notice> : null}
      </div>
    );
  }

  if (view === "running" && run) {
    const steps = progressSteps(run);
    const now = steps.find((step) => step.state === "running") ?? steps[steps.length - 1];
    const so = frame.arriving.length + frame.everyone.length;
    const looking = frame.everyone.length ? "Looking for more people" : "Finding people";
    return (
      <Strip
        title={run.stop ? "Stopping the search" : looking}
        action={run.stop ? null : <StopSearch goalId={goal.id} run={run} />}
      >
        {run.intent?.who ? <p className="mt-1 text-ink">Searching for {run.intent.who}</p> : null}
        <p className="mt-1 text-ink-muted">
          {now ? `${now.label}${now.detail ? `: ${now.detail}` : ""}. ` : ""}
          {so ? "People you already have stay in your list." : "People appear as they are found."}
        </p>
        <details className="mt-2">
          <summary className="cursor-pointer text-xs text-ink-muted hover:text-ink">
            Show steps
          </summary>
          <div className="mt-2">
            <LiveSteps title="Steps" steps={steps} working />
          </div>
        </details>
      </Strip>
    );
  }

  if (view === "failed" && run) {
    return (
      <div className="rounded-md border border-line px-4 py-3 text-sm">
        <p className="font-sans-semibold text-ink">The search did not finish</p>
        <p className="mt-1 text-ink-muted">
          {run.error ?? "Something went wrong on our side."}{" "}
          {frame.everyone.length
            ? "The people you already have are still in your list."
            : "Nobody was found this time."}
        </p>
        <Button className="mt-3" size="sm" onClick={() => void start()} loading={action.busy}>
          Try again
        </Button>
        {action.error ? <Notice className="mt-3">{action.error}</Notice> : null}
      </div>
    );
  }

  if (view === "stopped" && run) {
    return (
      <div className="rounded-md border border-line px-4 py-3 text-sm">
        <p className="font-sans-semibold text-ink">Search stopped</p>
        {run.notes?.[0] ? <p className="mt-1 text-ink-muted">{run.notes[0]}</p> : null}
      </div>
    );
  }

  if (view === "needs_detail" && run) {
    const question = run.widen_prompts?.[0] ?? "Who exactly do you want to meet?";
    const search = (who: string) =>
      action.run(() => searchAgainWith(goal.id, detailIntent(intent, who)));
    return (
      <div className="rounded-md border border-line px-4 py-4 text-sm">
        <p className="font-sans-semibold text-ink">{question}</p>
        <p className="mt-1 text-ink-muted">
          A role or a field is enough, such as product managers in fintech.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DETAIL_CHIPS.map((chip) => (
            <Button
              key={chip}
              size="xs"
              variant="quiet"
              disabled={action.busy}
              onClick={() => void search(chip)}
            >
              {chip}
            </Button>
          ))}
        </div>
        <Answer
          label="Or say it in your words"
          busy={action.busy}
          onSubmit={(v) => void search(v)}
        />
        {action.error ? <Notice className="mt-3">{action.error}</Notice> : null}
      </div>
    );
  }

  if (view === "too_few" && run) {
    return (
      <div className="rounded-md border border-line px-4 py-3 text-sm">
        <p className="font-sans-semibold text-ink">{fewTitle(run, frame.everyone.length)}</p>
        <p className="mt-1 text-ink-muted">
          We only show people a public page names. Help us look wider.
        </p>
        {run.widen_prompts?.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {run.widen_prompts.map((p) => (
              <Button
                key={p}
                size="xs"
                variant={prompt === p ? "primary" : "quiet"}
                onClick={() => setPrompt(p)}
              >
                {p}
              </Button>
            ))}
          </div>
        ) : null}
        {prompt ? (
          <Answer
            label={prompt}
            busy={action.busy}
            onSubmit={(value) =>
              void action.run(() => searchAgainWith(goal.id, widenIntent(intent, prompt, value)))
            }
          />
        ) : null}
        {action.error ? <Notice className="mt-3">{action.error}</Notice> : null}
      </div>
    );
  }

  return null;
}
