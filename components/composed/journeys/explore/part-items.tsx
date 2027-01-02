import type { SmallItem } from "@/components/composed/live-search/SmallSection";
import { Avatar } from "@/components/ui/Avatar";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { ExploreCommunity, ExploreMove, ExplorePerson } from "@/lib/data/explore";
import { counted } from "@/lib/explore/lists";
import { companyOf, dayOf } from "@/lib/explore/news";
import { safeHref } from "@/lib/safe-href";

import type { OnOpen } from "./ResultPanel";

/** The small cards of an industry's parts, the same while it is researched and once it opens. */

export const storyItem = (move: ExploreMove, onOpen: OnOpen): SmallItem => ({
  key: move.id,
  lead: <CompanyLogo logoUrl={null} seed={companyOf(move) || move.text} size="row" />,
  name: move.text,
  line: `${dayOf(move.daysAgo)} · ${move.kind}`,
  onOpen: () => onOpen({ kind: "story", move }),
});

/** `early`: the industry is not open yet, so there is no page to follow them from. */
export const personItem = (person: ExplorePerson, onOpen: OnOpen, early = false): SmallItem => ({
  key: person.id,
  lead: <Avatar name={person.name} size="row" />,
  name: person.name,
  line: person.headline,
  onOpen: () => onOpen({ kind: "person", person, early }),
});

export const partItem = (part: { slug: string; name: string; companies: number }): SmallItem => ({
  key: part.slug,
  icon: "layers",
  name: part.name,
  line: counted(part.companies, "company", "companies"),
});

export const problemItem = (problem: {
  slug: string;
  title: string;
  companyCount: number;
}): SmallItem => ({
  key: problem.slug,
  icon: "target",
  name: problem.title,
  line: `${counted(problem.companyCount, "company works", "companies work")} on it`,
});

export const communityItem = (community: ExploreCommunity): SmallItem => ({
  key: community.id,
  icon: "globe",
  name: community.name,
  line: community.why.text,
  href: safeHref(community.url) ?? undefined,
  external: true,
});
