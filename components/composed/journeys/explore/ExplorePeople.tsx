"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Tabs } from "@/components/ui/Tabs";
import {
  PEOPLE_TABS,
  useExploreIndustry,
  useExplorePeople,
  type ExploreIndustry,
  type ExplorePerson,
  type PeopleTab,
} from "@/lib/data/explore";

import { useFollows, useRememberVisit } from "./hooks";
import { IndustryNav, Loaded, useIndustrySlug } from "./industry";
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
  const { isFollowing, toggle } = useFollows();
  const on = isFollowing(id);
  return (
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
}

function PersonName({ person }: { person: ExplorePerson }) {
  const className = "font-sans-semibold text-ink underline underline-offset-4";
  if (!person.href) return <p className="font-sans-semibold text-ink">{person.name}</p>;
  return person.external ? (
    <a href={person.href} target="_blank" rel="noreferrer noopener" className={className}>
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

  return (
    <div>
      <Trail crumbs={[{ label: industry.name, href: `/explore/${slug}` }, { label: "People" }]} />
      <PageTitle
        title="People in this industry"
        sub="Following is private. The other person is never told."
      />
      <IndustryNav slug={slug} current="people" />

      {state.status === "loading" ? null : everyone.length === 0 && communities.length === 0 ? (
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
        <>
          <Tabs
            variant="underline"
            activeId={tab}
            onChange={(id) => setTab(id as PeopleTab)}
            items={PEOPLE_TABS.map((t) => ({
              id: t,
              label: t,
              count:
                t === "Communities"
                  ? communities.length
                  : everyone.filter((p) => p.tab === t).length,
            }))}
          />
          {tab !== "Communities" && people.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">
              {tab === "Researchers"
                ? "Researchers are not read yet. We need a public source that names them first."
                : `No ${tab.toLowerCase()} read yet.`}
            </p>
          ) : tab === "Communities" && communities.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">
              No community picked for this industry yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line rounded-md border border-line">
              {tab === "Communities"
                ? communities.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                      <div className="min-w-0 max-w-xl">
                        {c.url ? (
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="font-sans-semibold text-ink underline underline-offset-4"
                          >
                            {c.name}
                          </a>
                        ) : (
                          <p className="font-sans-semibold text-ink">{c.name}</p>
                        )}
                        {c.members ? <p className="text-xs text-ink-faint">{c.members}</p> : null}
                        <p className="mt-2 text-sm text-ink-muted">
                          <Claim claim={c.why} />
                        </p>
                      </div>
                      <FollowButton
                        id={c.id}
                        name={c.name}
                        kind="community"
                        href={`/explore/${slug}/people`}
                      />
                    </li>
                  ))
                : people.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                      <div className="flex min-w-0 max-w-xl items-start gap-3">
                        <Avatar name={p.name} size="md" />
                        <div className="min-w-0">
                          <PersonName person={p} />
                          <p className="text-sm text-ink-muted">{p.headline}</p>
                          <ul className="mt-2 space-y-1 text-sm text-ink">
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
                      <div className="flex gap-2">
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
                        <FollowButton id={p.id} name={p.name} href={`/explore/${slug}/people`} />
                      </div>
                    </li>
                  ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

export function ExplorePeople({ industry }: { industry?: string }) {
  const slug = useIndustrySlug(industry);
  return (
    <Screen what="people in this industry">
      <PeopleBody slug={slug} />
    </Screen>
  );
}
