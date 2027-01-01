"use client";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { SaveButton } from "@/components/composed/journeys/explore/Trail";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { FEATURES } from "@/lib/features";
import { findingQuestion, waysToReach, type ShownFinding } from "@/lib/journeys/research";

/** What can be done with a result: write, ask, save, or read the page it is from. `short`
 * keeps to the first two and Save, for a card. */
export function FindingActions({
  finding,
  short = false,
}: {
  finding: ShownFinding;
  short?: boolean;
}) {
  const ask = useAsk();
  const size = short ? "xs" : "sm";
  const reach = waysToReach({ person_id: finding.personId, has_email: finding.hasEmail });
  const page = (href: string, label: string) => (
    <Button
      size={size}
      variant="quiet"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      icon={<Ic n="link" />}
      className="max-w-full border-solid"
    >
      <span className="truncate">{label}</span>
    </Button>
  );
  return (
    <div className="flex flex-wrap items-start gap-2">
      {reach ? (
        <Button size={size} href={reach.href} icon={<Ic n="mail" />}>
          {reach.label}
        </Button>
      ) : null}
      {FEATURES.askInroad ? (
        <Button
          size={size}
          variant={reach || short ? "quiet" : "primary"}
          className="border-solid"
          icon={<Ic n="spark" />}
          onClick={() => ask.show(findingQuestion(finding))}
        >
          {finding.kind === "person" ? "Ask how to reach out" : "Ask how to use this"}
        </Button>
      ) : null}
      <SaveButton
        size={size}
        item={{
          id: `finding:${finding.id}`,
          kind: "Finding",
          label: [finding.name, finding.role].filter(Boolean).join(", ").slice(0, 200),
          href: "/saved",
          sourceUrl: finding.href,
        }}
      />
      {finding.website && !short ? page(finding.website, "Visit their website") : null}
      {short ? null : page(finding.href, `Open ${finding.source}`)}
    </div>
  );
}
