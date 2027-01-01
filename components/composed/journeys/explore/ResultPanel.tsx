"use client";

import { Claim } from "@/components/composed/workspace/Claim";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { PanelFrame, SidePanel } from "@/components/ui/SidePanel";
import { TextLink } from "@/components/ui/TextLink";
import type {
  ExploreCompany,
  ExploreMove,
  ExplorePart,
  ExplorePerson,
  ExplorePrimer,
} from "@/lib/data/explore";
import { counted } from "@/lib/explore/lists";
import { companyOf, dayOf } from "@/lib/explore/news";

import { FollowButton } from "./FollowButton";
import { KindBadge } from "./KindBadge";
import { MarketCompanyPanel } from "./MarketCompanyPanel";
import { sourceLabel } from "./MoveRow";
import { ProblemCompany } from "./ProblemCompany";
import { PrimerFrame, ProblemFrame, type Frame } from "./ReadingFrames";
import { SaveButton } from "./Trail";

/** What was pressed, to open over the page. */
export type Opened =
  | { kind: "company"; company: ExploreCompany }
  | { kind: "part"; part: ExplorePart; companies: ExploreCompany[] }
  /** `early`: its industry is not open yet, so there is no page to follow it from. */
  | { kind: "person"; person: ExplorePerson; early?: boolean }
  | { kind: "story"; move: ExploreMove }
  | { kind: "problem"; problem: string; title: string }
  | { kind: "primer"; primer: ExplorePrimer };

export type OnOpen = (opened: Opened) => void;

function PartFrame({
  part,
  companies,
  slug,
  onClose,
}: Frame & { part: ExplorePart; companies: ExploreCompany[] }) {
  return (
    <PanelFrame
      title={part.name}
      sub={counted(part.companies, "company", "companies")}
      onClose={onClose}
    >
      <ul>
        {companies.map((c) => (
          <ProblemCompany
            key={c.key}
            company={{ key: c.key, name: c.name, href: c.site, external: true, line: c.oneLine }}
            back={`/explore/${slug}`}
          />
        ))}
      </ul>
    </PanelFrame>
  );
}

function PersonFrame({
  person,
  early,
  slug,
  onClose,
}: Frame & { person: ExplorePerson; early?: boolean }) {
  const page = `/explore/${slug}/people`;
  return (
    <PanelFrame
      lead={<Avatar name={person.name} size="md" />}
      title={person.name}
      sub={person.headline}
      onClose={onClose}
      footer={
        <>
          {early ? null : (
            <>
              <FollowButton id={person.id} name={person.name} href={page} />
              <SaveButton
                size="xs"
                item={{ id: `person:${person.id}`, kind: "Person", label: person.name, href: page }}
              />
            </>
          )}
          {person.href ? (
            <TextLink href={person.href} external className="ml-auto text-sm">
              See the page that names them
            </TextLink>
          ) : null}
        </>
      }
    >
      <h3 className="mb-2 text-sm font-sans-semibold text-ink">Why them</h3>
      <ul className="grid gap-2 text-sm text-ink">
        {person.why.map((why) => (
          <li key={why.text}>
            <Claim claim={why} />
          </li>
        ))}
      </ul>
    </PanelFrame>
  );
}

function StoryFrame({ move, onClose }: Frame & { move: ExploreMove }) {
  const company = companyOf(move);
  return (
    <PanelFrame
      lead={<Avatar name={company} size="md" />}
      title={move.text}
      sub={dayOf(move.daysAgo)}
      tools={<KindBadge kind={move.kind} />}
      onClose={onClose}
      footer={
        move.sourceUrl ? (
          <Button href={move.sourceUrl} target="_blank" rel="noopener noreferrer" size="sm">
            Read the source
          </Button>
        ) : null
      }
    >
      <div className="grid gap-3 text-sm text-ink">
        {move.note ? <p>{move.note}</p> : null}
        <p className="text-ink-muted">From: {sourceLabel(move.sourceName)}</p>
        {move.companyHref ? (
          <p>
            <TextLink href={move.companyHref} external>
              Open the site of {company || "this company"}
            </TextLink>
          </p>
        ) : null}
      </div>
    </PanelFrame>
  );
}

const LABEL = {
  part: "Part of the industry",
  person: "Person",
  story: "Story",
  problem: "Problem",
  primer: "Primer",
} as const;

/** The record a card opened, over the page it was on. */
export function ResultPanel({ opened, name, ...frame }: Frame & { opened: Opened; name: string }) {
  if (opened.kind === "company") return <MarketCompanyPanel company={opened.company} {...frame} />;
  return (
    <SidePanel size="read" label={LABEL[opened.kind]} onClose={frame.onClose}>
      {opened.kind === "part" ? (
        <PartFrame part={opened.part} companies={opened.companies} {...frame} />
      ) : opened.kind === "person" ? (
        <PersonFrame person={opened.person} early={opened.early} {...frame} />
      ) : opened.kind === "story" ? (
        <StoryFrame move={opened.move} {...frame} />
      ) : opened.kind === "problem" ? (
        <ProblemFrame problem={opened.problem} title={opened.title} {...frame} />
      ) : (
        <PrimerFrame primer={opened.primer} name={name} {...frame} />
      )}
    </SidePanel>
  );
}
