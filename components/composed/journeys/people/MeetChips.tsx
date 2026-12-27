import { Badge } from "@/components/ui/Badge";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { reasonOf } from "@/lib/data/meet-list";

import { whereItIs } from "./meet-row";

export function ReasonChip({ person }: { person: MeetPerson }) {
  const reason = reasonOf(person);
  return reason ? <Badge tone={reason.tone}>{reason.label}</Badge> : null;
}

export function WhereChip({ person }: { person: MeetPerson }) {
  const where = whereItIs(person);
  return <Badge tone={where.tone}>{where.label}</Badge>;
}

export function OpenToTalk({ person }: { person: MeetPerson }) {
  return person.open_to_talk ? (
    <span className="font-sans-medium text-success">Says so</span>
  ) : (
    <span className="text-ink-faint">Not known</span>
  );
}
