"use client";

import { useId, useState } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { SaveButton } from "@/components/composed/journeys/explore/Trail";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { FEATURES } from "@/lib/features";
import { findingQuestion, waysToReach, type SeenFinding } from "@/lib/journeys/research";

/** One thing research found. Press it to read the words on the page and act on it. */
export function FindingRow({
  finding,
  openAtFirst = false,
}: {
  finding: SeenFinding;
  openAtFirst?: boolean;
}) {
  const [open, setOpen] = useState(openAtFirst);
  const ask = useAsk();
  const bodyId = useId();
  const reach = waysToReach({ person_id: finding.personId, has_email: finding.hasEmail });

  return (
    <li className="animate-fade-up py-3">
      <div className="flex items-start gap-3">
        {finding.kind === "person" ? (
          <Avatar name={finding.name} size="sm" />
        ) : (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-accent-subtle text-accent">
            <Ic n={finding.kind === "company" ? "building" : "globe"} size="s" />
          </span>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen(!open)}
          className="group flex min-w-0 flex-1 items-start gap-2 rounded-sm text-left text-sm"
        >
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="break-words font-sans-semibold text-ink group-hover:underline group-hover:underline-offset-4">
                {finding.name}
              </span>
              {finding.fresh ? <Badge tone="success">New</Badge> : null}
            </span>
            {finding.role ? <span className="block text-ink-muted">{finding.role}</span> : null}
            <span className={`mt-1 block text-ink ${open ? "" : "line-clamp-2"}`}>
              {finding.detail}
            </span>
          </span>
          <span
            className={`mt-0.5 shrink-0 text-ink-muted transition-transform duration-fast ${open ? "rotate-180" : ""}`}
          >
            <Ic n="chevd" size="s" />
          </span>
        </button>
        <SaveButton
          size="xs"
          item={{
            id: `finding:${finding.id}`,
            kind: "Finding",
            label: [finding.name, finding.role].filter(Boolean).join(", ").slice(0, 200),
            href: "/saved",
            sourceUrl: finding.href,
          }}
        />
      </div>
      <div id={bodyId} hidden={!open} className="mt-3 sm:pl-11">
        {finding.quote ? (
          <blockquote className="border-l-2 border-line-strong pl-3 text-sm text-ink-muted">
            &ldquo;{finding.quote}&rdquo;
          </blockquote>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          {reach ? (
            <Button size="sm" href={reach.href} icon={<Ic n="mail" />}>
              {reach.label}
            </Button>
          ) : null}
          {FEATURES.askInroad ? (
            <Button
              size="sm"
              variant={reach ? "quiet" : "primary"}
              className="border-solid"
              icon={<Ic n="spark" />}
              onClick={() => ask.show(findingQuestion(finding))}
            >
              {finding.kind === "person" ? "Ask how to reach out" : "Ask how to use this"}
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="quiet"
            href={finding.href}
            target="_blank"
            rel="noopener noreferrer"
            icon={<Ic n="link" />}
            className="max-w-full border-solid"
          >
            <span className="truncate">Open {finding.source}</span>
          </Button>
        </div>
      </div>
    </li>
  );
}
