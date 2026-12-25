import type { MeetPerson } from "@/lib/api-client/meet-people";
import { isNotRelevant, wayIn } from "@/lib/data/meet-people-view";

export function bestWay(person: MeetPerson): string {
  const way = wayIn(person);
  if (way.kind === "email") return "Email";
  return way.kind === "profile" ? way.label : "Not found yet";
}

export function whereItIs(person: MeetPerson): {
  label: "Not relevant" | "Answered" | "Contacted" | "New" | "To write";
  tone: "neutral" | "teal" | "warning";
} {
  if (isNotRelevant(person)) return { label: "Not relevant", tone: "neutral" };
  if (person.stage === "replied") return { label: "Answered", tone: "teal" };
  if (person.stage === "contacted") return { label: "Contacted", tone: "neutral" };
  if (person.is_new) return { label: "New", tone: "neutral" };
  return { label: "To write", tone: "warning" };
}
