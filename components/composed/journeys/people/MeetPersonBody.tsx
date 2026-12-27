import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Avatar } from "@/components/ui/Avatar";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { useNeverContact } from "@/lib/data/do-not-contact";
import {
  NO_FIT_DETAILS,
  cleanQuote,
  fitRows,
  hostOf,
  seenOn,
  wayIn,
} from "@/lib/data/meet-people-view";
import { usableEmail } from "@/lib/data/email-rule";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { safeHref } from "@/lib/safe-href";

import { EmailRuleBlock } from "./EmailRuleBlock";
import { FitMark } from "./FitMark";

export function MeetPersonBody({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const never = useNeverContact();
  const rows = fitRows(person);
  const way = wayIn(person);
  const finders = useEmailFinders();
  const ground = person.common_ground ?? [];
  const talk = person.open_to_talk;
  const talkHref = safeHref(talk?.source_url);
  const sources = person.sources ?? [];
  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={person.name} />
        <p className="text-sm text-ink-muted">
          {[person.title, person.org, person.place].filter(Boolean).join(" · ")}
        </p>
      </div>
      <Panel tone="accent" title="Why you two">
        {ground.length ? (
          <ul className="grid gap-2 text-sm text-ink">
            {ground.map((item) => (
              <li key={`${item.kind}:${item.text}`}>{item.text}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">Nothing in common found yet</p>
        )}
      </Panel>
      <Panel title="Open to talk">
        {talk ? (
          <div className="grid gap-1 text-sm">
            <p className="text-ink">Says so</p>
            <q className="block break-words text-ink">{talk.quote}</q>
            {talkHref ? (
              <p>
                <TextLink href={talkHref} external>
                  {hostOf(talkHref)}
                </TextLink>
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-ink-muted">Not known</p>
        )}
      </Panel>
      {sources.length ? (
        <Panel title="What they said">
          <ul className="grid gap-3 text-sm">
            {sources.map((source) => {
              const quote = cleanQuote(source.quote, person.name);
              const date = seenOn(source.seen_at);
              return (
                <li key={source.url} className="text-ink-muted">
                  {quote ? <q className="block break-words text-ink">{quote}</q> : null}
                  <TextLink href={source.url} external>
                    {hostOf(source.url)}
                  </TextLink>
                  {date ? ` · read ${date}` : ""}
                </li>
              );
            })}
          </ul>
        </Panel>
      ) : null}
      <Panel title={person.fit != null ? `Why this fit · ${person.fit} of 100` : "Why this fit"}>
        {rows.length ? (
          <ul className="grid gap-1.5 text-sm">
            {rows.map((row) => (
              <li key={row.criterion} className="flex items-start gap-2">
                <FitMark result={row.result} />
                <span className="min-w-0 flex-1 text-ink">
                  <span className="font-sans-semibold">{row.criterion}</span>
                  <span className="text-ink-muted"> · {row.evidence}</span>
                </span>
                <span className="tabular-nums text-ink-muted">{row.points} pts</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">{NO_FIT_DETAILS}</p>
        )}
      </Panel>
      <Panel title="How to reach them">
        <div className="grid gap-2 text-sm">
          {way.kind === "email" ? (
            <p className="flex flex-wrap items-center gap-2 text-ink">
              {never.blocked(way.value) ? (
                <span>{way.value} (never contact)</span>
              ) : (
                <TextLink href={`mailto:${way.value}`}>{way.value}</TextLink>
              )}
              <EmailStatusBadge status={way.status} provider={way.provider} />
            </p>
          ) : null}
          {way.kind === "profile" && way.label !== "LinkedIn" ? (
            <p>
              <TextLink href={way.url} external>
                {way.label}
              </TextLink>
            </p>
          ) : null}
          {way.kind !== "email" || !usableEmail(person) ? (
            <EmailRuleBlock person={person} goalId={goalId} finders={finders} />
          ) : null}
        </div>
      </Panel>
    </>
  );
}
