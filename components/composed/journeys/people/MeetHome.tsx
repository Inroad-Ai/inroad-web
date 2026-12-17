"use client";

import { useMemo, useState } from "react";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { Stat } from "@/components/ui/Stat";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import {
  SearchAsWideAsItGets,
  actionError,
  findMore,
  searchAgainWith,
  startMeetSearch,
  useFirstSearch,
  useMeetGoalPeople,
  useMeetPeopleSearch,
} from "@/lib/data/meet-people";
import {
  RUNNING_INTRO,
  TOP,
  agoText,
  detailIntent,
  fewTitle,
  foundSoFar,
  intentFrom,
  isNotRelevant,
  isRunning,
  needsAccounts,
  peopleStats,
  placeIntent,
  progressSteps,
  shownNotes,
  sortPeople,
  uniquePeople,
  viewOf,
  widenIntent,
} from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

import { MeetBrief } from "./MeetBrief";
import { Group, PeopleList } from "./MeetPeople";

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

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-surface p-6">
      <p className="font-sans-semibold text-ink">{title}</p>
      {children}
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
      className="mt-4 flex flex-wrap items-end gap-3"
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

function NeedsDetail({ goal, run }: { goal: Goal; run: MeetPeopleRun }) {
  const action = useAction();
  const question = run.widen_prompts?.[0] ?? "Who exactly do you want to meet?";
  const intent = intentFrom(goal.intent);
  const search = (who: string) =>
    action.run(() => searchAgainWith(goal.id, detailIntent(intent, who)));
  return (
    <Panel title={question}>
      <p className="mt-1 text-sm text-ink-muted">
        A role or a field is enough, such as product managers in fintech.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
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
    </Panel>
  );
}

/** Look for more people: past what the last search covered, with a way to
 * change who or where when nothing wider is left. */
function MorePanel({
  goal,
  run,
  onMore,
  busy,
  asWide,
}: {
  goal: Goal;
  run: MeetPeopleRun;
  onMore: () => void;
  busy: boolean;
  asWide: string | null;
}) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [change, setChange] = useState<"who" | "where" | null>(null);
  const action = useAction();
  const intent = intentFrom(goal.intent);
  const few = viewOf(run) === "too_few";
  return (
    <Panel title={few ? fewTitle(run) : "Want more people?"}>
      <p className="mt-1 text-sm text-ink-muted">
        {few
          ? "We only show people a public page names. Help us look wider."
          : "We go past what the last search covered. People you already have stay in your list."}
      </p>
      {few && run.widen_prompts?.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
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
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="quiet" size="sm" onClick={onMore} disabled={busy}>
          Find more people
        </Button>
        {asWide ? (
          <>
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
          </>
        ) : null}
      </div>
      {asWide ? <p className="mt-3 text-sm text-ink">{asWide}</p> : null}
      {asWide && change ? (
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
    </Panel>
  );
}

function StatsRow({
  stats,
  lastSearched,
}: {
  stats: ReturnType<typeof peopleStats>;
  lastSearched: string | null;
}) {
  return (
    <section aria-label="Your people at a glance" className="rounded-md border border-line p-6">
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        <Stat value={stats.total} label="People found" />
        <Stat value={stats.strong} label="Strong matches" />
        <Stat value={stats.withEmail} label="With an email" />
        <Stat value={stats.fresh} label="New this search" />
      </div>
      {lastSearched ? (
        <p className="mt-5 border-t border-line pt-4 text-sm text-ink-muted">
          Last searched {lastSearched}
        </p>
      ) : null}
    </section>
  );
}

function SearchNotes({ run }: { run: MeetPeopleRun }) {
  const notes = shownNotes(run);
  if (!notes.length) return null;
  return (
    <details className="rounded-md border border-line px-5 py-4 text-sm">
      <summary className="cursor-pointer font-sans-semibold text-ink">About this search</summary>
      <ul className="mt-3 grid gap-2 text-ink-muted" aria-label="Notes">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </details>
  );
}

function Search({ goal }: { goal: Goal }) {
  const state = useMeetPeopleSearch(goal.id);
  const goalPeople = useMeetGoalPeople(goal.id);
  const action = useAction();
  const [asWide, setAsWide] = useState<string | null>(null);

  const neverSearched =
    state.status === "ready" &&
    state.data === null &&
    goalPeople.status === "ready" &&
    goalPeople.data.total === 0;
  const first = useFirstSearch(goal.id, neverSearched);

  const everyone = useMemo(
    () => (goalPeople.status === "ready" ? uniquePeople(goalPeople.data) : []),
    [goalPeople],
  );

  if (state.status === "loading") return <Skeleton className="h-32" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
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

  const stats = peopleStats(everyone);
  const best = sortPeople(
    everyone.filter((person) => !isNotRelevant(person)),
    "fit",
  );
  const top = best.slice(0, TOP);
  const known = new Set(everyone.map((person) => person.id));
  const arriving = foundSoFar(run).filter((person) => !known.has(person.id));
  const starting = view === "none" && first.starting;
  const lastSearched = agoText(run?.finished_at ?? run?.started_at);

  return (
    <div className="grid gap-6">
      {starting ? (
        <LiveSteps
          title="Starting your first search"
          intro="Your first people are on their way. This usually takes one to two minutes. You can leave this page."
          steps={[]}
          working
        />
      ) : null}
      {view === "none" && !starting ? (
        <Panel title="Find your first people">
          <p className="mt-1 text-sm text-ink-muted">
            We search public pages, such as event speaker lists, team pages and developer profiles,
            for people who fit. Every person comes with the page that names them.
          </p>
          <Button className="mt-4" onClick={start} disabled={action.busy}>
            Find people
          </Button>
          {first.error ? <Notice className="mt-3">{first.error}</Notice> : null}
        </Panel>
      ) : null}
      {view === "running" ? (
        <LiveSteps
          title={everyone.length ? "Looking for more people" : "Finding people"}
          intro={
            everyone.length
              ? "The people you already have stay in your list. New ones are added when the search ends."
              : RUNNING_INTRO
          }
          steps={progressSteps(run)}
          working
        />
      ) : null}
      {view === "failed" && run ? (
        <Panel title="The search did not finish">
          <p className="mt-1 text-sm text-ink-muted">
            {run.error ?? "Something went wrong on our side."} Nothing was lost.
          </p>
          <Button className="mt-4" onClick={start} disabled={action.busy}>
            Try again
          </Button>
        </Panel>
      ) : null}
      {view === "needs_detail" && run ? <NeedsDetail goal={goal} run={run} /> : null}

      {everyone.length ? <StatsRow stats={stats} lastSearched={lastSearched} /> : null}

      {arriving.length ? (
        <Group title="Found so far" sub="Fit and emails are still being checked.">
          <PeopleList people={arriving} goalId={goal.id} />
        </Group>
      ) : null}

      {top.length ? (
        <Group
          title="Your best matches"
          sub={`The ${top.length === 1 ? "closest fit" : `${top.length} closest fits`}, strongest first.`}
          action={
            stats.total > top.length ? (
              <Button href="/contacts" variant="quiet" size="sm">
                See all {stats.total} people
              </Button>
            ) : (
              <Button href="/contacts" variant="quiet" size="sm">
                Open people
              </Button>
            )
          }
        >
          <PeopleList people={top} goalId={goal.id} />
        </Group>
      ) : null}

      {needsAccounts(run) ? (
        <Notice tone="neutral" boxed>
          Connect Hunter or Apollo on the{" "}
          <TextLink href="/integrations">Integrations page</TextLink> to find work emails.
        </Notice>
      ) : null}

      {run && (view === "ready" || view === "too_few" || (view === "failed" && everyone.length)) ? (
        <MorePanel goal={goal} run={run} onMore={more} busy={action.busy} asWide={asWide} />
      ) : null}
      {run && view !== "running" ? <SearchNotes run={run} /> : null}
      {action.error ? <Notice>{action.error}</Notice> : null}
    </div>
  );
}

/** The meet people home: what they asked for, the search, and the best people found. */
export function MeetHome({ goal }: { goal: Goal | undefined }) {
  return (
    <div className="grid gap-6">
      <PageTitle
        title="People worth meeting"
        sub="Real people a public page names, with the reason they fit."
      />
      <MeetBrief goal={goal} />
      {goal ? <Search goal={goal} /> : null}
    </div>
  );
}
