"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { searchAgainWith, startMeetSearch } from "@/lib/data/meet-people";
import {
  detailIntent,
  fewTitle,
  intentFrom,
  progressSteps,
  widenIntent,
} from "@/lib/data/meet-people-view";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";
import type { Goal } from "@/lib/workspace/types";

import { StopSearch } from "./StopSearch";
import { useAction } from "./useAction";
import type { MeetFrame } from "./useMeetFrame";

const DETAIL_CHIPS = ["Founders", "Engineers", "Designers", "Product managers", "Investors"];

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
      <PipelineLoader
        variant="strip"
        heading="Starting your first search"
        tagline="People appear here as they are found, usually within two minutes. You can leave this page."
      />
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
    const looking = frame.everyone.length ? "Looking for more people" : "Finding people";
    const some = frame.arriving.length + frame.everyone.length > 0;
    return (
      <PipelineLoader
        variant="strip"
        heading={run.stop ? "Stopping the search" : looking}
        tagline={
          <>
            {run.intent?.who ? <p>Searching for {run.intent.who}</p> : null}
            <p>
              {some
                ? "People you already have stay in your list."
                : "People appear as they are found."}
            </p>
          </>
        }
        steps={toLoaderSteps(progressSteps(run))}
        working
        startedAt={run.started_at ? Date.parse(run.started_at) : null}
        action={run.stop ? null : <StopSearch goalId={goal.id} run={run} />}
      />
    );
  }

  if (view === "failed" && run) {
    return (
      <div className="rounded-card border border-warning/30 bg-warning-subtle px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-warning">
            <Ic n="info" />
          </span>
          <div className="min-w-0 flex-1 basis-52">
            <p className="font-sans-semibold text-ink">The search did not finish</p>
            <p className="text-ink-muted">
              {run.error ?? "Something went wrong on our side."}{" "}
              {frame.everyone.length
                ? "The people you already have are still in your list."
                : "Nobody was found this time."}
            </p>
          </div>
          <Button
            size="sm"
            className="border-solid"
            variant="quiet"
            onClick={() => void start()}
            loading={action.busy}
          >
            Try again
          </Button>
        </div>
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
              className="border-solid"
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
                className="border-solid"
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
