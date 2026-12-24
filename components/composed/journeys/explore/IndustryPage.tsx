"use client";

import Link from "next/link";
import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Ic } from "@/components/ui/kit";
import { Switch } from "@/components/ui/Switch";
import { useExploreIndustry, type ExploreIndustry } from "@/lib/data/explore";

import { GoalMaker } from "./GoalMaker";
import { useRememberVisit } from "./hooks";
import { Skeleton } from "@/components/ui/Skeleton";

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
              follow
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
            industry={industry.name}
            onCancel={() => setGoalOpen(false)}
            onAdded={() => setGoalOpen(false)}
          />
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0">
          <section className="mb-8">
            <h2 className="text-sm font-sans-semibold text-ink-muted">Sub-industries</h2>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-ink-muted">
                  <tr className="border-b border-line-strong">
                    <th className="py-2 pr-4 font-sans-medium">
                      <span className="sr-only">Sub-industry</span>
                    </th>
                    <th className="px-3 py-2 font-sans-medium">Companies</th>
                    <th className="px-3 py-2 font-sans-medium">Rounds, 12 mo</th>
                    <th className="px-3 py-2 font-sans-medium">Hiring posts, 90 d</th>
                    {showFit ? <th className="px-3 py-2 font-sans-medium">Software fit</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {industry.subAreas.map((a) => (
                    <tr key={a.name}>
                      <td className="py-2.5 pr-4 font-sans-semibold text-ink">{a.name}</td>
                      <td className="px-3 py-2.5 text-ink">{a.companies}</td>
                      <td className="px-3 py-2.5 text-ink">{count(a.rounds12m)}</td>
                      <td className="px-3 py-2.5 text-ink">{count(a.hiring90d)}</td>
                      {showFit && a.fit ? (
                        <td className="px-3 py-2.5 text-ink">
                          <span className="flex flex-wrap items-center gap-2">
                            <span>{a.fit.level}</span>
                            <Provenance kind="inferred" />
                          </span>
                          <span className="block text-xs text-ink-muted">{a.fit.why}</span>
                        </td>
                      ) : showFit ? (
                        <td className="px-3 py-2.5 text-ink-faint">Not known yet</td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 border-t border-line pt-2 text-xs text-ink-muted">
              <Claim claim={industry.countsCaption} />
            </p>
          </section>

          <section>
            <h2 className="text-sm font-sans-semibold text-ink-muted">
              Problems companies say they solve
            </h2>
            {industry.problems.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">
                Not enough companies share a problem yet. We list a problem once several say it.
              </p>
            ) : (
              <ul className="mt-1 divide-y divide-line border-b border-line">
                {industry.problems.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/explore/${slug}/${p.slug}`}
                      className="group flex items-center justify-between gap-4 py-2.5"
                    >
                      <span className="min-w-0">
                        <span className="block font-sans-semibold text-ink group-hover:underline group-hover:underline-offset-4">
                          {p.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-muted">{p.summary}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-ink-muted">
                        {p.companyCount} {p.companyCount === 1 ? "company" : "companies"}
                        <Ic n="arrow" size="s" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-md border border-line bg-surface-raised p-4">
            <h2 className="text-sm font-sans-semibold text-ink-muted">In one paragraph</h2>
            {industry.paragraph ? (
              <>
                <p className="mt-2 font-serif text-lg leading-relaxed text-ink">
                  {industry.paragraph}
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <Provenance kind="inferred" label="Written by Inroad" />
                  <span>From the sources on this page.</span>
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">
                Not written yet. It is written once enough companies here are read.
              </p>
            )}
          </section>

          <section className="rounded-md border border-line p-4">
            <h2 className="text-sm font-sans-semibold text-ink-muted">
              For you, if you add a profile
            </h2>
            {canShowFit ? (
              <label className="mt-2 flex items-center gap-2 text-sm text-ink">
                <Switch checked={showFit} onChange={setShowFit} label="Show which fit you" />
                Show which sub-industries fit you
              </label>
            ) : null}
            <p className="mt-2 text-sm text-ink">
              We could show which of these companies fit your skills. Optional: add them in{" "}
              <Link href="/profile" className="underline underline-offset-4">
                your profile
              </Link>
              . Nothing is stored about you from this page.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

export function IndustryPage({ industry }: { industry?: string }) {
  const slug = useIndustrySlug(industry);
  return (
    <Screen what="this industry">
      {slug === null ? <Skeleton className="h-64 rounded-md" /> : <IndustryBody slug={slug} />}
    </Screen>
  );
}
