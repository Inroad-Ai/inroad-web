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
  COMMUNITIES,
  PEOPLE_TABS,
  PERSON_TAB,
  industryBySlug,
  type PeopleTab,
} from "@/lib/workspace/fixtures/explore";
import { ALL_PEOPLE } from "@/lib/workspace/fixtures";

import { useFollows, useRememberVisit } from "./hooks";
import { IndustryNav, UnknownIndustry, useIndustrySlug } from "./industry";
import { SaveButton, Trail } from "./Trail";

function FollowButton({ id, name }: { id: string; name: string }) {
  const { isFollowing, toggle } = useFollows();
  const on = isFollowing(id);
  return (
    <Button
      variant={on ? "quiet" : "primary"}
      size="xs"
      aria-pressed={on}
      aria-label={`${on ? "Unfollow" : "Follow"} ${name}`}
      icon={on ? <Ic n="check" size="s" /> : undefined}
      onClick={() => toggle(id)}
    >
      {on ? "Following" : "Follow"}
    </Button>
  );
}

function PeopleBody({ slug }: { slug: string }) {
  const industry = industryBySlug(slug);
  const [tab, setTab] = useState<PeopleTab>("Founders");
  useRememberVisit(
    industry ? { href: `/explore/${slug}/people`, label: `${industry.name}: people` } : null,
  );

  if (!industry) return <UnknownIndustry />;

  const hasPeople = slug === "climate-tech";
  const people = ALL_PEOPLE.filter((p) => PERSON_TAB[p.id] === tab);

  return (
    <div>
      <Trail crumbs={[{ label: industry.name, href: `/explore/${slug}` }, { label: "People" }]} />
      <PageTitle
        title="People in this industry"
        sub="Following is private. The other person is never told."
      />
      <IndustryNav slug={slug} current="people" />

      {!hasPeople ? (
        <EmptyBlock
          title={`People in ${industry.name} are not read yet`}
          action={
            <Button href="/explore/climate-tech/people" variant="quiet" size="sm">
              See people in climate tech
            </Button>
          }
        >
          We have read people for climate tech so far.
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
                  ? COMMUNITIES.length
                  : ALL_PEOPLE.filter((p) => PERSON_TAB[p.id] === t).length,
            }))}
          />
          <ul className="mt-4 divide-y divide-line rounded-md border border-line">
            {tab === "Communities"
              ? COMMUNITIES.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                    <div className="min-w-0 max-w-xl">
                      <p className="font-sans-semibold text-ink">{c.name}</p>
                      <p className="text-xs text-ink-faint">{c.members}</p>
                      <p className="mt-2 text-sm text-ink-muted">
                        <Claim claim={c.why} />
                      </p>
                    </div>
                    <FollowButton id={c.id} name={c.name} />
                  </li>
                ))
              : people.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                    <div className="flex min-w-0 max-w-xl items-start gap-3">
                      <Avatar name={p.name} size="md" />
                      <div className="min-w-0">
                        <Link
                          href={`/contacts/${p.id}`}
                          className="font-sans-semibold text-ink underline underline-offset-4"
                        >
                          {p.name}
                        </Link>
                        <p className="text-sm text-ink-muted">{p.headline}</p>
                        <ul className="mt-2 space-y-1 text-sm text-ink">
                          {p.why.map((w) => (
                            <li key={w.text}>
                              <Claim claim={w} />
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 text-sm">
                          <Link
                            href={`/messages/new?person=${p.id}`}
                            className="font-sans-semibold text-ink underline underline-offset-4"
                          >
                            Write to {p.name}
                          </Link>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <SaveButton
                        size="xs"
                        item={{
                          id: `person:${p.id}`,
                          kind: "Person",
                          label: p.name,
                          href: `/contacts/${p.id}`,
                        }}
                      />
                      <FollowButton id={p.id} name={p.name} />
                    </div>
                  </li>
                ))}
          </ul>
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
