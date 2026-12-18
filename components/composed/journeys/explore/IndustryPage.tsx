"use client";

import Link from "next/link";
import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Switch } from "@/components/ui/Switch";
import { useExploreIndustry, type ExploreIndustry } from "@/lib/data/explore";

import { GoalMaker } from "./GoalMaker";
import { useRememberVisit } from "./hooks";
import { IndustryNav, Loaded, useIndustrySlug } from "./industry";
import { SaveButton, Trail } from "./Trail";

/** A count that was not read shows as "not known yet", never as 0. */
function count(n: number | null) {
  return n === null ? <span className="text-ink-faint">Not known yet</span> : n;
}

function IndustryBody({ slug }: { slug: string }) {
  const state = useExploreIndustry(slug);
  const industry = state.status === "ready" ? state.data : null;
  useRememberVisit(industry ? { href: `/explore/${slug}`, label: industry.name } : null);
  return <Loaded state={state}>{(i) => <IndustryView slug={slug} industry={i} />}</Loaded>;
}

function IndustryView({ slug, industry }: { slug: string; industry: ExploreIndustry }) {
  const [showFit, setShowFit] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const canShowFit = industry.subAreas.some((a) => a.fit);

  return (
    <div>
      <Trail crumbs={[{ label: industry.name }]} />
      <PageTitle
        title={industry.name}
        sub={industry.blurb}
        actions={
          <>
            <SaveButton
              item={{
                id: `industry:${slug}`,
                kind: "Industry",
                label: industry.name,
                href: `/explore/${slug}`,
              }}
            />
            <Button size="sm" onClick={() => setGoalOpen((o) => !o)} aria-expanded={goalOpen}>
              Make this a goal
            </Button>
          </>
        }
      />
      <IndustryNav slug={slug} current="overview" />

      {goalOpen ? (
        <div className="mb-6">
          <GoalMaker
            initial={`Understand ${industry.name.toLowerCase()}`}
            onCancel={() => setGoalOpen(false)}
            onAdded={() => setGoalOpen(false)}
          />
        </div>
      ) : null}

      <section className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl text-ink">Sub-industries</h2>
          {canShowFit ? (
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              <Switch checked={showFit} onChange={setShowFit} label="Show which fit you" />
              Show which fit you
            </label>
          ) : null}
        </div>
        <div className="mt-3 overflow-x-auto rounded-md border border-line">
          <table className="w-full text-left text-sm">
            <thead className="text-2xs uppercase tracking-wide text-ink-muted">
              <tr>
                <th className="px-4 py-2 font-sans-medium">Sub-industry</th>
                <th className="px-4 py-2 font-sans-medium">Companies</th>
                <th className="px-4 py-2 font-sans-medium">Rounds in 12 months</th>
                <th className="px-4 py-2 font-sans-medium">Hiring posts in 90 days</th>
                {showFit ? <th className="px-4 py-2 font-sans-medium">Software fit</th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {industry.subAreas.map((a) => (
                <tr key={a.name}>
                  <td className="px-4 py-2 text-ink">{a.name}</td>
                  <td className="px-4 py-2 text-ink">{a.companies}</td>
                  <td className="px-4 py-2 text-ink">{count(a.rounds12m)}</td>
                  <td className="px-4 py-2 text-ink">{count(a.hiring90d)}</td>
                  {showFit && a.fit ? (
                    <td className="px-4 py-2 text-ink">
                      <span className="flex flex-wrap items-center gap-2">
                        <span>{a.fit.level}</span>
                        <Provenance kind="inferred" />
                      </span>
                      <span className="block text-xs text-ink-muted">{a.fit.why}</span>
                    </td>
                  ) : showFit ? (
                    <td className="px-4 py-2 text-ink-faint">Not known yet</td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          <Claim claim={industry.countsCaption} />
        </p>
        {showFit ? (
          <p className="mt-1 text-xs text-ink-muted">
            This is a general read for software roles. Add your skills in{" "}
            <Link href="/profile" className="underline underline-offset-4">
              your profile
            </Link>{" "}
            to make it about you. Nothing is stored about you from this switch.
          </p>
        ) : null}
      </section>

      <section className="mb-8">
        <h2 className="font-serif text-xl text-ink">Problems companies say they solve</h2>
        {industry.problems.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            Not enough companies share a problem yet. We list a problem once several say it.
          </p>
        ) : null}
        <ul className="mt-3 divide-y divide-line rounded-md border border-line empty:hidden">
          {industry.problems.map((p) => (
            <li key={p.slug} className="flex flex-wrap items-start justify-between gap-3 p-4">
              <div className="min-w-0 max-w-xl">
                <Link
                  href={`/explore/${slug}/${p.slug}`}
                  className="font-sans-semibold text-ink underline underline-offset-4"
                >
                  {p.title}
                </Link>
                <p className="mt-1 text-sm text-ink-muted">{p.summary}</p>
              </div>
              <span className="text-sm text-ink-muted">{p.companyCount} companies</span>
            </li>
          ))}
        </ul>
      </section>

      {industry.paragraph ? (
        <section className="mb-4">
          <h2 className="font-serif text-xl text-ink">In one paragraph</h2>
          <p className="mt-2 max-w-prose font-serif text-base leading-relaxed text-ink">
            {industry.paragraph}
          </p>
          <p className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
            <Provenance kind="inferred" label="Written by Inroad" />
            <span>From the pages and announcements counted above.</span>
          </p>
        </section>
      ) : null}
    </div>
  );
}

export function IndustryPage({ industry }: { industry?: string }) {
  const slug = useIndustrySlug(industry);
  return (
    <Screen what="this industry">
      <IndustryBody slug={slug} />
    </Screen>
  );
}
