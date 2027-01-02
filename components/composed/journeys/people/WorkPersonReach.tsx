"use client";

import { useState } from "react";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { lookupEmail } from "@/lib/data/people";
import { lookupProblem, NO_EMAIL_FOUND, type LookupProblem } from "@/lib/outreach/lookup-problem";
import { rankedWarm } from "@/lib/workspace/people-state";
import type { Person } from "@/lib/workspace/types";

import { LookupNote } from "./LookupNote";
import { WarmPathDiagram } from "./WarmPathDiagram";
import { WorkPersonBlock as Block } from "./WorkPersonBlock";

export function WorkPersonReach({ person }: { person: Person }) {
  const [looking, setLooking] = useState(false);
  const [problem, setProblem] = useState<LookupProblem | null>(null);
  const contact = person.email;
  const paths = rankedWarm(person);
  const findEmail = () => {
    setLooking(true);
    setProblem(null);
    lookupEmail(person.id)
      .then((found) => setProblem(found ? null : NO_EMAIL_FOUND))
      .catch((caught: unknown) => setProblem(lookupProblem(caught)))
      .finally(() => setLooking(false));
  };
  return (
    <>
      <Block title="Warm paths">
        {paths.length === 0 ? (
          <p className="text-sm text-ink-muted">
            {person.email || person.profileUrl
              ? "We found no one who connects you. You can write to them directly."
              : "We found no one who connects you."}
          </p>
        ) : (
          <>
            <WarmPathDiagram paths={paths} them={person.name} />
            <ol className="mt-3 space-y-2 text-sm text-ink">
              {paths.map((p) => (
                <li key={p.viaName} className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={
                      p.strength === "Strong"
                        ? "success"
                        : p.strength === "Medium"
                          ? "teal"
                          : "neutral"
                    }
                  >
                    {p.strength}
                  </Badge>
                  <b>{p.viaName}</b>
                  <span>{p.reason}</span>
                  <Provenance kind={p.source} />
                </li>
              ))}
            </ol>
          </>
        )}
        <p className="mt-3 text-xs text-ink-muted">
          Introlee does not read anyone&apos;s contact list.
        </p>
      </Block>

      <Block title="Contact">
        {contact ? (
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
            <span className="font-sans-semibold">{contact.address}</span>
            <EmailStatusBadge
              status={contact.status}
              provider={contact.provider}
              checkedAt={contact.checkedAt}
              source
            />
          </p>
        ) : (
          <div>
            <p className="text-sm text-ink-muted">
              We have not looked up an email. We only do that when you ask.
            </p>
            <Button
              className="mt-2"
              size="sm"
              variant="quiet"
              loading={looking}
              onClick={findEmail}
            >
              Look up email
            </Button>
            {problem ? (
              <p className="mt-2">
                <LookupNote problem={problem} name={person.name} company={person.companyName} />
              </p>
            ) : null}
          </div>
        )}
      </Block>
    </>
  );
}
