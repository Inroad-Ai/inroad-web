"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Provenance } from "@/components/ui/Provenance";
import { Textarea } from "@/components/ui/Textarea";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { JOURNEYS, suggestJourney } from "@/lib/journeys/suggest";
import { ago } from "@/lib/workspace/dates";
import { HOME_ACTIVITY, HOME_ROWS, HOME_SIDE } from "@/lib/workspace/fixtures/home";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";
import type { JourneyKey } from "@/lib/workspace/types";

const NUDGES: Record<JourneyKey, { id: string; text: string; href: string; cta: string }> = {
  job_seeker: {
    id: "n-resume",
    text: "Add your resume so fit scores use your real experience.",
    href: "/profile",
    cta: "Open profile",
  },
  founder: {
    id: "n-product",
    text: "Describe your product once. Every search uses it.",
    href: "/product",
    cta: "Open product",
  },
  explore: {
    id: "n-industry",
    text: "Pick a second industry to compare.",
    href: "/explore",
    cta: "Open explore",
  },
  meet_people: {
    id: "n-connect",
    text: "Connect your email to find people you already know.",
    href: "/settings",
    cta: "Open connections",
  },
};

const NO_FLAG = false;
const NO_DISMISSED: string[] = [];

function AddGoalCard() {
  const { addGoal } = useGoals();
  const router = useRouter();
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<JourneyKey | null>(null);

  const suggestion = text.trim() ? (picked ?? suggestJourney(text)) : null;

  return (
    <section className="rounded-md border border-line-strong p-5">
      <h2 className="font-serif text-xl text-ink">Add your goal</h2>
      <p className="mt-1 text-sm text-ink-muted">
        One sentence is enough. You can change it later.
      </p>
      <div className="mt-4">
        <Field label="What do you want to do?" htmlFor="goal-text">
          <Textarea
            id="goal-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="For example: find a backend role at a climate company"
          />
        </Field>
      </div>
      {suggestion ? (
        <div className="mt-4">
          <p className="text-sm text-ink">
            This looks like <b>{JOURNEYS[suggestion].name}</b>. {JOURNEYS[suggestion].blurb}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(JOURNEYS) as JourneyKey[])
              .filter((j) => j !== suggestion)
              .map((j) => (
                <button
                  key={j}
                  type="button"
                  className="text-xs text-ink-muted underline underline-offset-4"
                  onClick={() => setPicked(j)}
                >
                  Use {JOURNEYS[j].name} instead
                </button>
              ))}
          </div>
        </div>
      ) : null}
      <Button
        className="mt-4"
        disabled={!suggestion}
        onClick={() => {
          if (!suggestion) return;
          addGoal(text.trim(), suggestion);
          router.replace("/overview");
        }}
      >
        Save goal
      </Button>
    </section>
  );
}

function HomeBody() {
  const params = useSearchParams();
  const { firstName, user } = useCurrentUser();
  const { active, journey, hasGoal } = useGoals();
  const [welcomed, setWelcomed] = useUserState<boolean>("welcomed", NO_FLAG);
  const [dismissed, setDismissed] = useUserState<string[]>("nudgesDismissed", NO_DISMISSED);

  const cfg = JOURNEY_CONFIG[journey];
  const rows = HOME_ROWS[journey];
  const side = HOME_SIDE[journey];
  const nudge = NUDGES[journey];
  const showAdd = !hasGoal || params.get("goal") === "new";

  return (
    <div>
      {!welcomed ? (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-md bg-surface-raised px-4 py-3">
          <p className="text-sm text-ink">Your workspace is ready, {firstName}.</p>
          <Button variant="ghost" size="xs" onClick={() => setWelcomed(true)}>
            Dismiss
          </Button>
        </div>
      ) : null}
      {user?.draft ? (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-md border border-line-strong px-4 py-3">
          <p className="text-sm text-ink">Pick up where you left off.</p>
          <Button href="/onboarding" variant="quiet" size="xs">
            Continue setup
          </Button>
        </div>
      ) : null}

      {showAdd ? <AddGoalCard /> : null}

      <PageTitle
        title={cfg.homeTitle}
        sub={active ? cfg.homeSub(active.text) : "Add a goal to get started."}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ol className="divide-y divide-line rounded-md border border-line">
          {rows.map((row) => (
            <li key={row.title} className="flex flex-wrap items-start justify-between gap-3 p-4">
              <div className="min-w-0 max-w-xl">
                <p className="font-sans-semibold text-ink">{row.title}</p>
                <p className="mt-1 text-sm text-ink-muted">{row.why}</p>
                <div className="mt-2">
                  <Provenance kind={row.source} />
                </div>
              </div>
              <Button href={row.href} variant="quiet" size="sm">
                {row.cta}
              </Button>
            </li>
          ))}
        </ol>

        <aside className="h-fit rounded-md border border-line p-4">
          <h2 className="font-sans-semibold text-ink">{side.title}</h2>
          <ul className="mt-2 space-y-1 text-sm text-ink-muted">
            {side.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <Link
            href={side.href}
            className="mt-3 inline-block text-sm font-sans-semibold text-ink underline underline-offset-4"
          >
            {side.cta}
          </Link>
        </aside>
      </div>

      {!dismissed.includes(nudge.id) ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-raised px-4 py-3">
          <p className="text-sm text-ink">{nudge.text}</p>
          <div className="flex gap-2">
            <Button href={nudge.href} variant="quiet" size="xs">
              {nudge.cta}
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setDismissed([...dismissed, nudge.id])}
            >
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      <section className="mt-8">
        <h2 className="font-serif text-xl text-ink">Recent activity</h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-line">
          <table className="w-full text-left text-sm">
            <thead className="text-2xs uppercase tracking-wide text-ink-muted">
              <tr>
                <th className="px-4 py-2 font-sans-medium">When</th>
                <th className="px-4 py-2 font-sans-medium">What</th>
                <th className="px-4 py-2 font-sans-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {HOME_ACTIVITY[journey].map((a) => (
                <tr key={a.what}>
                  <td className="whitespace-nowrap px-4 py-2 text-ink-muted">{ago(a.daysAgo)}</td>
                  <td className="px-4 py-2 text-ink">{a.what}</td>
                  <td className="px-4 py-2">
                    <Claim claim={{ text: a.sourceName, source: a.source }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function HomePage() {
  return (
    <Screen what="your home page">
      <HomeBody />
    </Screen>
  );
}
