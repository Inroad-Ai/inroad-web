"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { Tabs } from "@/components/ui/Tabs";
import { safeHref } from "@/lib/safe-href";
import {
  PEOPLE_TABS,
  useExploreIndustry,
  useExplorePeople,
  type ExploreIndustry,
  type ExplorePerson,
  type PeopleTab,
} from "@/lib/data/explore";

import { useFollows, useRememberVisit } from "./hooks";
import { Skeleton } from "@/components/ui/Skeleton";

import { IndustryNav, IndustryRoute, Loaded } from "./industry";
import { SaveButton, Trail } from "./Trail";

function FollowButton({
  id,
  name,
  kind = "person",
  href,
}: {
  id: string;
  name: string;
  kind?: "person" | "community";
  href: string;
}) {
  const { isFollowing, toggle, failedFor } = useFollows();
  const on = isFollowing(id);
  const failed = failedFor(id, kind);
  const button = (
    <Button
      variant={on ? "quiet" : "primary"}
      size="xs"
      aria-pressed={on}
      aria-label={`${on ? "Unfollow" : "Follow"} ${name}`}
      icon={on ? <Ic n="check" size="s" /> : undefined}
      onClick={() => toggle(id, name, kind, href)}
    >
      {on ? "Following" : "Follow"}
    </Button>
  );
  if (!failed) return button;
  return (
    <div className="flex flex-col items-end gap-1">
      {button}
      <Notice size="xs">
        {failed === "full"
          ? "Your saved list is full. Remove some to follow more."
          : `Could not ${failed === "save" ? "follow" : "unfollow"} ${name}. Try again.`}
      </Notice>
    </div>
  );
}

function PersonName({ person }: { person: ExplorePerson }) {
  const className = "font-sans-semibold text-ink underline underline-offset-4";
  const external = person.external ? safeHref(person.href) : null;
  if (!person.href || (person.external && !external))
    return <p className="font-sans-semibold text-ink">{person.name}</p>;
  return external ? (
    <a href={external} target="_blank" rel="noreferrer noopener" className={className}>
      {person.name}
    </a>
  ) : (
    <Link href={person.href} className={className}>
      {person.name}
    </Link>
  );
}

function PeopleBody({ slug }: { slug: string }) {
  const state = useExploreIndustry(slug);
  const industry = state.status === "ready" ? state.data : null;
  useRememberVisit(
    industry ? { href: `/explore/${slug}/people`, label: `${industry.name}: people` } : null,
  );
  return <Loaded state={state}>{(i) => <PeopleView slug={slug} industry={i} />}</Loaded>;
}

function PeopleView({ slug, industry }: { slug: string; industry: ExploreIndustry }) {
  const [tab, setTab] = useState<PeopleTab>("Founders");
  const state = useExplorePeople(slug);
  const read = state.status === "ready" ? state.data : null;
  const everyone = read?.people ?? [];
  const communities = read?.communities ?? [];
  const people = everyone.filter((p) => p.tab === tab);
  const PERSON_TABS = PEOPLE_TABS.filter((t) => t !== "Communities");

  return (
    <div>
      <Trail crumbs={[{ label: industry.name, href: `/explore/${slug}` }, { label: "People" }]} />
      <PageTitle
        title="People in this industry"
        sub="Founders, investors, researchers and communities, with why each is worth following."
      />
      <IndustryNav slug={slug} current="people" />

      {state.status === "loading" ? (
        <Skeleton className="h-64 rounded-md" />
      ) : state.status === "error" ? (
        <ErrorBlock
          what="the people in this industry"
          message={state.message}
          onRetry={state.reload}
        />
      ) : everyone.length === 0 && communities.length === 0 ? (
        <EmptyBlock
          title={`People in ${industry.name} are not read yet`}
          action={
            <Button href={`/explore/${slug}`} variant="quiet" size="sm">
              Back to {industry.name}
            </Button>
          }
        >
          We list founders named on a public page, and investors whose portfolio lists companies
          here.
        </EmptyBlock>
      ) : (
        <div className="grid gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <Tabs
              variant="underline"
              activeId={tab}
              onChange={(id) => setTab(id as PeopleTab)}
              items={PERSON_TABS.map((t) => ({
                id: t,
                label: t,
                count: everyone.filter((p) => p.tab === t).length,
              }))}
            />
            {people.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                {tab === "Researchers"
                  ? "No researcher named on a company page here yet."
                  : tab === "Investors"
                    ? "No investor on our list has a portfolio page that names a company here."
                    : `No ${tab.toLowerCase()} read yet.`}
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {people.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 py-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <Avatar name={p.name} size="md" />
                      <div className="min-w-0">
                        <PersonName person={p} />
                        <p className="text-sm text-ink-muted">{p.headline}</p>
                        <ul className="mt-1 space-y-1 text-sm text-ink">
                          {p.why.map((w) => (
                            <li key={w.text}>
                              <Claim claim={w} />
                            </li>
                          ))}
                        </ul>
                        {p.canWrite ? (
                          <p className="mt-2 text-sm">
                            <Link
                              href={`/messages/new?person=${p.id}`}
                              className="font-sans-semibold text-ink underline underline-offset-4"
                            >
                              Write to {p.name}
                            </Link>
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <FollowButton id={p.id} name={p.name} href={`/explore/${slug}/people`} />
                      <SaveButton
                        size="xs"
                        item={{
                          id: `person:${p.id}`,
                          kind: "Person",
                          label: p.name,
                          href: p.external
                            ? `/explore/${slug}/people`
                            : (p.href ?? `/explore/${slug}/people`),
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="space-y-4">
            <section>
              <h2 className="text-sm font-sans-semibold text-ink-muted">Communities</h2>
              {communities.length === 0 ? (
                <p className="mt-2 text-sm text-ink-muted">
                  No community picked for this industry yet.
                </p>
              ) : (
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-ink-muted">
                      <tr className="border-b border-line-strong">
                        <th className="py-2 pr-3 font-sans-medium">Community</th>
                        <th className="py-2 pr-3 font-sans-medium">Why join</th>
                        <th className="py-2 font-sans-medium">
                          <span className="sr-only">Follow</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {communities.map((c) => (
                        <tr key={c.id} className="align-top">
                          <td className="py-2.5 pr-3">
                            {safeHref(c.url) ? (
                              <a
                                href={safeHref(c.url) ?? undefined}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="text-ink underline underline-offset-4"
                              >
                                {c.name}
                              </a>
                            ) : (
                              <span className="text-ink">{c.name}</span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-ink">{c.why.text}</td>
                          <td className="py-2 text-right">
                            <FollowButton
                              id={c.id}
                              name={c.name}
                              kind="community"
                              href={`/explore/${slug}/people`}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <p className="rounded-md border border-line bg-surface-raised p-4 text-sm text-ink">
              Following is silent: IntroLee adds their companies&apos; news to What is moving. No
              one is notified.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

export function ExplorePeople({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} what="the people in this industry">
        {(slug) => <PeopleBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
