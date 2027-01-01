import { Avatar } from "@/components/ui/Avatar";
import { Ic } from "@/components/ui/kit";
import type { ShownFinding } from "@/lib/journeys/research";

/** A face for a person, a building for a company, a globe for anything else. */
export function FindingMark({ finding }: { finding: ShownFinding }) {
  if (finding.kind === "person") return <Avatar name={finding.name} size="sm" />;
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-accent-subtle text-accent">
      <Ic n={finding.kind === "company" ? "building" : "globe"} size="s" />
    </span>
  );
}
