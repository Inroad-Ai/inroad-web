"use client";

import { useState } from "react";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import {
  SearchAsWideAsItGets,
  findMore,
  searchAgainWith,
  startMeetSearch,
  useMeetGoalPeople,
  useMeetPeopleSearch,
} from "@/lib/data/meet-people";
import {
  RUNNING_INTRO,
  STILL_CHECKING,
  TOP,
  detailIntent,
  fewTitle,
  foundSoFar,
  intentFrom,
  isRunning,
  needsAccounts,
  placeIntent,
  progressSteps,
  shownNotes,
  viewOf,
  widenIntent,
} from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

import { FoundSoFar, GroupedPeople } from "./MeetPeople";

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
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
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
      className="mt-3 flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) onSubmit(value);
      }}
    >
      <div className="min-w-[16rem] flex-1">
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

function TooFew({ goal, run }: { goal: Goal; run: MeetPeopleRun }) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const action = useAction();
  const intent = intentFrom(goal.intent);
  return (
    <section className="mt-5 rounded-md border border-line p-5">
      <p className="font-sans-semibold text-ink">{fewTitle(run)}</p>
      <p className="mt-1 text-sm text-ink-muted">
        We only show people a public page names. Help us look wider.
      </p>
      {run.widen_prompts?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {run.widen_prompts.map((p) => (
            <Button
              key={p}
              size="sm"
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
            action.run(() => searchAgainWith(goal.id, widenIntent(intent, prompt, value)))
          }
        />
      ) : null}
      {action.error ? <Notice className="mt-3">{action.error}</Notice> : null}
    </section>
  );
}

function NeedsDetail({ goal, run }: { goal: Goal; run: MeetPeopleRun }) {
  const action = useAction();
  const question = run.widen_prompts?.[0] ?? "Who exactly do you want to meet?";
  const intent = intentFrom(goal.intent);
  const search = (who: string) =>
    action.run(() => searchAgainWith(goal.id, detailIntent(intent, who)));
  return (
    <section className="mt-5 rounded-md border border-line p-5">
      <p className="font-sans-semibold text-ink">{question}</p>
      <p className="mt-1 text-sm text-ink-muted">
        A role or a field is enough, such as product managers in fintech.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {DETAIL_CHIPS.map((chip) => (
          <Button
            key={chip}
            size="sm"
            variant="quiet"
            disabled={action.busy}
            onClick={() => search(chip)}
          >
            {chip}
          </Button>
        ))}
      </div>
      <Answer label="Or say it in your words" busy={action.busy} onSubmit={search} />
      {action.error ? <Notice className="mt-3">{action.error}</Notice> : null}
    </section>
  );
}

/** Find more has nothing wider to search: the API's words, and a way to
 * look somewhere else. */
function AsWideAsItGets({ goal, message }: { goal: Goal; message: string }) {
  const [change, setChange] = useState<"who" | "where" | null>(null);
  const action = useAction();
  const intent = intentFrom(goal.intent);
  return (
    <section className="rounded-md border border-line p-5">
      <p className="font-sans-semibold text-ink">{message}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={change === "who" ? "primary" : "quiet"}
          onClick={() => setChange("who")}
        >
          Change who
        </Button>
        <Button
          size="sm"
          variant={change === "where" ? "primary" : "quiet"}
          onClick={() => setChange("where")}
        >
          Change where
        </Button>
      </div>
      {change ? (
        <Answer
          label={change === "who" ? "Who do you want to meet?" : "Where should we look?"}
          busy={action.busy}
          onSubmit={(value) =>
            action.run(() =>
              searchAgainWith(
                goal.id,
                change === "who" ? detailIntent(intent, value) : placeIntent(intent, value),
              ),
            )
          }
        />
      ) : null}
      {action.error ? <Notice className="mt-3">{action.error}</Notice> : null}
    </section>
  );
}

function Search({ goal }: { goal: Goal }) {
  const state = useMeetPeopleSearch(goal.id);
  const people = useMeetGoalPeople(goal.id);
  const action = useAction();
  const [asWide, setAsWide] = useState<string | null>(null);
  if (state.status === "loading") return <Skeleton className="mt-5 h-32" />;
  if (state.status === "error") return <Notice className="mt-5">{state.message}</Notice>;
  const run = state.data;
  const view = viewOf(run);
  const running = isRunning(run);
  const start = () => action.run(() => startMeetSearch(goal.id));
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
  const found = <FoundSoFar people={foundSoFar(run)} note={STILL_CHECKING} />;

  return (
    <div className="mt-5 grid gap-5">
      {view === "none" ? (
        <div>
          <p className="text-sm text-ink-muted">
            We search public pages, such as event speaker lists, team pages and articles, for people
            who fit. Every person comes with the page that names them.
          </p>
          <Button className="mt-3" onClick={start} disabled={action.busy}>
            Find people
          </Button>
        </div>
      ) : null}
      {view === "running" ? (
        <LiveSteps
          title="Finding people"
          intro={RUNNING_INTRO}
          steps={progressSteps(run)}
          working
        />
      ) : null}
      {view === "failed" && run ? (
        <div>
          <Notice boxed>{run.error ?? "The search failed."}</Notice>
          <Button className="mt-3" onClick={start} disabled={action.busy}>
            Try again
          </Button>
        </div>
      ) : null}
      {view === "needs_detail" && run ? <NeedsDetail goal={goal} run={run} /> : null}
      {view === "too_few" && run ? <TooFew goal={goal} run={run} /> : null}
      {needsAccounts(run) ? (
        <Notice tone="neutral" boxed>
          Connect Hunter or Apollo on the{" "}
          <TextLink href="/integrations">Integrations page</TextLink> to find work emails.
        </Notice>
      ) : null}
      {people.status === "ready" ? (
        <GroupedPeople
          people={people.data}
          limit={TOP}
          current={running ? found : undefined}
          runningId={running && run ? run.run_id : undefined}
        />
      ) : running ? (
        found
      ) : null}
      {view === "ready" || view === "too_few" ? (
        <div>
          <Button variant="quiet" size="sm" onClick={more} disabled={action.busy}>
            Find more
          </Button>
        </div>
      ) : null}
      {asWide ? <AsWideAsItGets goal={goal} message={asWide} /> : null}
      {shownNotes(run).length && view !== "running" ? (
        <ul className="grid gap-1 text-sm text-ink-muted" aria-label="Notes">
          {shownNotes(run).map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
      {action.error ? <Notice>{action.error}</Notice> : null}
    </div>
  );
}

/** The meet people home: what they asked for, the search, and the best people found. */
export function MeetHome({ goal }: { goal: Goal | undefined }) {
  const intent = intentFrom(goal?.intent);
  return (
    <div>
      <PageTitle title="Who you want to meet" sub={goal?.text ?? ""} />
      <section className="rounded-md border border-line p-5">
        <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">Who</p>
        <p className="mt-1 text-lg text-ink">{intent.who || "Not set"}</p>
        {intent.why ? <p className="mt-2 text-sm text-ink-muted">Why: {intent.why}</p> : null}
        {intent.where?.length ? (
          <p className="mt-1 text-sm text-ink-muted">Where: {intent.where.join(", ")}</p>
        ) : null}
      </section>
      {goal ? <Search goal={goal} /> : null}
    </div>
  );
}
