import { NoWayYet } from "@/components/composed/journeys/people/NoWayYet";
import { findEmailFor } from "@/lib/data/people";
import { byPick } from "@/lib/outreach/contact-choice";
import { reachableRow } from "@/lib/outreach/reachable";
import type { ReactNode } from "react";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Claim } from "@/components/composed/workspace/Claim";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { postedLine } from "@/lib/match-reason";
import { postingLinkText } from "@/lib/posting-link";
import { safeHref } from "@/lib/safe-href";
import type { CompanyDetail } from "@/lib/types";
import type { Company } from "@/lib/workspace/types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-sans-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

function Link({ url, children }: { url: string | null | undefined; children: ReactNode }) {
  const href = url ? safeHref(url) : null;
  return href ? (
    <TextLink href={href} external>
      {children}
    </TextLink>
  ) : null;
}

/** A place is where the job is, not a reason it fits. */
function OpeningPlace({ where, reason }: { where?: string; reason: string }) {
  const why = where && /^based in /i.test(reason) ? "" : reason;
  return (
    <>
      {where ? <p className="text-ink-muted">{where}</p> : null}
      {why ? <p className="text-ink-muted">{why}</p> : null}
    </>
  );
}

/** What we read about the company, block by block; a block with no data is left out. */
export function CompanySummary({
  detail,
  company,
  onSeePeople,
}: {
  detail: CompanyDetail;
  company: Company;
  onSeePeople: () => void;
}) {
  const roles = detail.fitting_roles ?? [];
  const matched = detail.skill_match?.matched ?? [];
  const missing = detail.skill_match?.missing ?? [];
  const listed = detail.people ?? [];
  // Someone nothing ties to the job is not suggested here. The People tab lists everyone.
  const people = byPick(listed.filter((person) => person.contact_rank != null)).slice(0, 3);
  const places = new Map(company.roles.map((role) => [role.id, role.where]));
  const said = postedLine(detail.matched_posted_text) ? null : detail.matched_posted_text;

  return (
    <div className="grid gap-5 text-sm">
      {said ? (
        <Section title="What they said">
          <blockquote className="break-words border-l-2 border-accent-line pl-3 text-ink">
            {said}
          </blockquote>
          <p className="mt-1">
            <Link url={detail.matched_role_url}>{postingLinkText(detail.matched_role_url)}</Link>
          </p>
        </Section>
      ) : null}
      {roles.length > 0 ? (
        <Section title="Openings that fit">
          <ul className="grid gap-2">
            {roles.map((role) => (
              <li key={role.key} className="rounded-card border border-line p-3">
                <p className="font-sans-semibold text-ink">
                  {role.title} <span className="text-ink-muted">{role.match.score}</span>
                </p>
                <OpeningPlace where={places.get(role.key)} reason={role.reason} />
                <Link url={role.url}>Open the posting</Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      {company.mentions.length > 0 ? (
        <Section title="Things worth mentioning">
          <ul className="grid gap-1 text-ink">
            {company.mentions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Section>
      ) : null}
      {matched.length + missing.length > 0 ? (
        <Section title="Skills">
          {matched.length > 0 ? (
            <p className="flex flex-wrap gap-2">
              {matched.map((skill) => (
                <Badge key={skill} tone="success">
                  {skill}
                </Badge>
              ))}
            </p>
          ) : null}
          {missing.length > 0 ? (
            <p className="mt-2 text-ink-muted">Not on your profile: {missing.join(", ")}</p>
          ) : null}
        </Section>
      ) : null}
      {company.facts.length > 0 || detail.funding_round ? (
        <Section title="Facts">
          <dl className="divide-y divide-line">
            {company.facts.map((fact, index) => (
              <div key={index} className="grid grid-cols-[8rem_1fr] gap-3 py-2">
                <dt className="text-ink-muted">{fact.label}</dt>
                <dd className="min-w-0 break-words text-ink">
                  <Claim claim={fact} />
                </dd>
              </div>
            ))}
            {detail.funding_round ? (
              <div className="grid grid-cols-[8rem_1fr] gap-3 py-2">
                <dt className="text-ink-muted">Funding</dt>
                <dd className="text-ink">{detail.funding_round.label}</dd>
              </div>
            ) : null}
          </dl>
        </Section>
      ) : null}
      <Section title="People">
        {listed.length === 0 ? (
          <p className="text-ink-muted">Nobody found yet</p>
        ) : people.length === 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-ink-muted">
            <p>Nobody we found here is tied to this job.</p>
            <Button size="xs" variant="quiet" onClick={onSeePeople}>
              See everyone we found
            </Button>
          </div>
        ) : (
          <ul className="grid gap-2">
            {people.map((person) => (
              <li key={person.id} className="flex flex-wrap items-center gap-2">
                <span className="font-sans-semibold text-ink">{person.name}</span>
                <span className="text-ink-muted">{person.title}</span>
                <span className="basis-full text-xs text-ink-muted">
                  {person.contact_reason ?? "Nothing we read ties them to this job."}
                </span>
                {person.email ? <EmailStatusBadge status={person.email_status} /> : null}
                <span className="ml-auto">
                  {reachableRow(person) ? (
                    <TextLink href={`/messages/new?person=${person.id}`}>Write</TextLink>
                  ) : (
                    <NoWayYet
                      name={person.name}
                      company={company.name}
                      look={() => findEmailFor(person.id)}
                    />
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
