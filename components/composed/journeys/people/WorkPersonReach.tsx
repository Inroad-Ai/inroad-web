"use client";

import { useState } from "react";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { lookupEmail } from "@/lib/data/people";
import { rankedWarm } from "@/lib/workspace/people-state";
import type { Person } from "@/lib/workspace/types";

import { WarmPathDiagram } from "./WarmPathDiagram";
import { WorkPersonBlock as Block } from "./WorkPersonBlock";

export function WorkPersonReach({ person }: { person: Person }) {
  const [lookup, setLookup] = useState<"idle" | "looking" | "none" | "failed">("idle");
  const contact = person.email;
  const paths = rankedWarm(person);
  const findEmail = () => {
    setLookup("looking");
    lookupEmail(person.id)
      .then((found) => setLookup(found ? "idle" : "none"))
      .catch(() => setLookup("failed"));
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
          Inroad does not read anyone&apos;s contact list.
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
              loading={lookup === "looking"}
              onClick={findEmail}
            >
              Look up email
            </Button>
            {lookup === "none" ? (
              <Notice className="mt-2" tone="neutral">
                None of your connected email finders had an address for them.
              </Notice>
            ) : null}
            {lookup === "failed" ? (
              <Notice className="mt-2" tone="error">
                The lookup did not go through. Nothing was changed. Try again later.
              </Notice>
            ) : null}
          </div>
        )}
      </Block>
    </>
  );
}
