"use client";

import { all, Arriving } from "@/components/composed/journeys/founder/launch/BuildSection";
import { Avatar } from "@/components/ui/Avatar";
import { ItemCard } from "@/components/ui/ItemCard";
import { TextLink } from "@/components/ui/TextLink";
import type { ExploreCommunity, ExplorePerson } from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import { counted } from "@/lib/explore/lists";
import { safeHref } from "@/lib/safe-href";

import { FollowButton } from "./FollowButton";
import { OpenTitle } from "./OpenTitle";
import type { OnOpen } from "./ResultPanel";
import { Nothing, PartBody, ResultSection } from "./ResultSection";

const PEOPLE = 6;
const COMMUNITIES = 4;

type PeopleRead = Reloadable<{
  people: ExplorePerson[];
  communities: ExploreCommunity[];
} | null>;

export function PeoplePart({
  read,
  slug,
  onOpen,
}: {
  read: PeopleRead;
  slug: string;
  onOpen: OnOpen;
}) {
  const count = read.status === "ready" ? (read.data?.people.length ?? 0) : 0;
  const page = `/explore/${slug}/people`;
  return (
    <ResultSection
      id="people"
      title={count ? `${counted(count, "person", "people")} to follow` : "People"}
      href={page}
      action={count ? all(count, "person", "people") : undefined}
    >
      <PartBody read={read} what="the people">
        {(data) =>
          data?.people.length ? (
            <Arriving>
              {data.people.slice(0, PEOPLE).map((person) => (
                <ItemCard
                  key={person.id}
                  lead={<Avatar name={person.name} size="md" />}
                  title={
                    <OpenTitle onOpen={() => onOpen({ kind: "person", person })}>
                      {person.name}
                    </OpenTitle>
                  }
                  sub={person.headline}
                  corner={<FollowButton id={person.id} name={person.name} href={page} />}
                />
              ))}
            </Arriving>
          ) : (
            <Nothing>No one named yet. People show here once a public page names them.</Nothing>
          )
        }
      </PartBody>
    </ResultSection>
  );
}

export function CommunitiesPart({ read, slug }: { read: PeopleRead; slug: string }) {
  const count = read.status === "ready" ? (read.data?.communities.length ?? 0) : 0;
  const page = `/explore/${slug}/people`;
  return (
    <ResultSection
      id="communities"
      title={count ? counted(count, "community", "communities") : "Communities"}
      href={page}
      action={count > COMMUNITIES ? all(count, "community", "communities") : undefined}
    >
      <PartBody read={read} what="the communities">
        {(data) =>
          data?.communities.length ? (
            <Arriving>
              {data.communities.slice(0, COMMUNITIES).map((community) => {
                const link = safeHref(community.url);
                return (
                  <ItemCard
                    key={community.id}
                    title={
                      link ? (
                        <TextLink href={link} external>
                          {community.name}
                        </TextLink>
                      ) : (
                        community.name
                      )
                    }
                    corner={
                      <FollowButton
                        id={community.id}
                        name={community.name}
                        kind="community"
                        href={page}
                      />
                    }
                  >
                    <p className="mt-2 text-ink">{community.why.text}</p>
                  </ItemCard>
                );
              })}
            </Arriving>
          ) : (
            <Nothing>No community picked for this industry yet.</Nothing>
          )
        }
      </PartBody>
    </ResultSection>
  );
}
