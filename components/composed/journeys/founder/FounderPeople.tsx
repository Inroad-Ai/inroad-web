"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { TwoPane } from "@/components/composed/workspace/TwoPane";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Tabs } from "@/components/ui/Tabs";
import { dataSource } from "@/lib/data/flags";
import { ago } from "@/lib/workspace/dates";
import { personById } from "@/lib/workspace/fixtures";
import {
  COFOUNDER_SKILLS,
  FOUNDER_GROUPS,
  type FounderTab,
} from "@/lib/workspace/fixtures/founder";
import { useUserState } from "@/lib/workspace/store";
import type { Person } from "@/lib/workspace/types";

import { LivePeoplePage } from "./live/LiveDiscoverPages";

const TABS = (Object.keys(FOUNDER_GROUPS) as FounderTab[]).map((id) => ({
  id,
  label: FOUNDER_GROUPS[id].label,
  count: FOUNDER_GROUPS[id].ids.length,
}));

const NO_SAVED: string[] = [];

function Detail({
  person,
  group,
  saved,
  onSave,
  onBack,
}: {
  person: Person;
  group: FounderTab;
  saved: boolean;
  onSave: () => void;
  onBack: () => void;
}) {
  return (
    <div className="rounded-md border border-line p-5">
      <button
        type="button"
        className="mb-3 text-sm text-ink-muted underline underline-offset-4 lg:hidden"
        onClick={onBack}
      >
        Back to list
      </button>
      <div className="flex items-start gap-3">
        <Avatar name={person.name} />
        <div>
          <h2 className="font-serif text-xl text-ink">{person.name}</h2>
          <p className="text-sm text-ink-muted">{person.headline}</p>
        </div>
      </div>

      <h3 className="mt-5 font-sans-semibold text-ink">
        {group === "cofounders" ? "Why you two" : "Why you should talk"}
      </h3>
      <ul className="mt-2 space-y-2 text-sm">
        {person.why.map((w) => (
          <li key={w.text}>
            <Claim claim={w} />
          </li>
        ))}
      </ul>

      {group === "cofounders" ? (
        <>
          <h3 className="mt-5 font-sans-semibold text-ink">Complementary skills</h3>
          <div className="mt-2 overflow-x-auto rounded-md border border-line">
            <table className="w-full text-left text-sm">
              <thead className="text-2xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-3 py-2 font-sans-medium">Skill</th>
                  <th className="px-3 py-2 font-sans-medium">You</th>
                  <th className="px-3 py-2 font-sans-medium">{person.name}</th>
                  <th className="px-3 py-2 font-sans-medium">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COFOUNDER_SKILLS.map((r) => (
                  <tr key={r.skill}>
                    <td className="px-3 py-2 text-ink">{r.skill}</td>
                    <td className="px-3 py-2 text-ink-muted">{r.you}</td>
                    <td className="px-3 py-2 text-ink-muted">{r.her}</td>
                    <td className="px-3 py-2">
                      <Provenance kind={r.source} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      {person.talksAbout.length > 0 ? (
        <>
          <h3 className="mt-5 font-sans-semibold text-ink">What they talk about</h3>
          <ul className="mt-2 space-y-1 text-sm text-ink-muted">
            {person.talksAbout.map((t) => (
              <li key={t.text} className="flex flex-wrap items-center gap-2">
                <span className="text-ink">{t.text}</span>
                <Provenance kind={t.source} />
                <span className="text-xs text-ink-faint">{ago(t.daysAgo)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {person.warmPaths.length > 0 ? (
        <>
          <h3 className="mt-5 font-sans-semibold text-ink">Warm paths</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {person.warmPaths.map((w) => (
              <li key={w.viaName} className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{w.strength}</Badge>
                <span className="text-ink">
                  Via {w.viaName}: {w.reason}
                </span>
                <Provenance kind={w.source} />
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button href={`/messages/new?person=${person.id}`} size="sm">
          Write directly
        </Button>
        <Button href={`/contacts/${person.id}/introduce`} variant="quiet" size="sm">
          Request an introduction
        </Button>
        <Button href={`/contacts/${person.id}`} variant="quiet" size="sm">
          View profile
        </Button>
        <Button variant="ghost" size="sm" onClick={onSave} aria-pressed={saved}>
          {saved ? "Saved" : "Save"}
        </Button>
      </div>
    </div>
  );
}

function PeopleBody() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("group");
  const group: FounderTab = TABS.some((t) => t.id === raw) ? (raw as FounderTab) : "cofounders";
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useUserState<string[]>("fd:savedPeople", NO_SAVED);

  const people = FOUNDER_GROUPS[group].ids
    .map((id) => personById(id))
    .filter((p): p is Person => Boolean(p));
  const current = people.find((p) => p.id === picked) ?? people[0] ?? null;

  const list =
    people.length === 0 ? (
      <EmptyBlock title="Nobody here yet">
        Add more detail to your product description and we will look again.
      </EmptyBlock>
    ) : (
      <ul className="divide-y divide-line rounded-md border border-line">
        {people.map((p) => {
          const active = p.id === current?.id;
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-current={active}
                onClick={() => {
                  setPicked(p.id);
                  setOpen(true);
                }}
                className={`flex w-full items-start gap-3 p-4 text-left hover:bg-surface-raised ${active ? "bg-surface-raised" : ""}`}
              >
                <Avatar name={p.name} />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-sans-semibold text-ink">{p.name}</span>
                    <Badge tone="neutral">{p.kind}</Badge>
                    {saved.includes(p.id) ? <Badge tone="teal">Saved</Badge> : null}
                  </span>
                  <span className="block text-sm text-ink-muted">{p.headline}</span>
                  <span className="mt-1 block text-xs text-ink-muted">{p.why[0]?.text}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    );

  return (
    <div>
      <PageTitle
        title="Founders, buyers and partners"
        sub="People who share your market, with the reason each one is here."
      />
      <div className="mb-5">
        <Tabs
          variant="underline"
          items={TABS}
          activeId={group}
          onChange={(id) => {
            setPicked(null);
            setOpen(false);
            router.replace(`/contacts?tab=founders&group=${id}`);
          }}
        />
      </div>
      <TwoPane
        list={list}
        detailOpen={open}
        detail={
          current ? (
            <Detail
              key={current.id}
              person={current}
              group={group}
              saved={saved.includes(current.id)}
              onSave={() =>
                setSaved(
                  saved.includes(current.id)
                    ? saved.filter((id) => id !== current.id)
                    : [...saved, current.id],
                )
              }
              onBack={() => setOpen(false)}
            />
          ) : (
            <EmptyBlock title="Pick a person to see why." />
          )
        }
      />
    </div>
  );
}

export function FounderPeople() {
  if (dataSource("founder") === "live") return <LivePeoplePage />;
  return (
    <Screen what="founders and contacts">
      <Suspense>
        <PeopleBody />
      </Suspense>
    </Screen>
  );
}
