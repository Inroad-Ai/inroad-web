import type { Conversation, MeetPerson } from "@/lib/api-client/meet-people";
import { reachOf } from "@/lib/data/email-rule";
import { conversationOf, isNotRelevant } from "@/lib/data/meet-people-view";

export function bestWay(person: MeetPerson): string {
  return reachOf(person).label;
}

export const CONVERSATION_LABEL: Record<Exclude<Conversation, "none">, string> = {
  written: "Written",
  sent: "Sent",
  answered: "Answered",
  call_booked: "Call booked",
  met: "Met",
};

export function whereItIs(person: MeetPerson): {
  label: string;
  tone: "neutral" | "teal" | "warning" | "success";
} {
  if (isNotRelevant(person)) return { label: "Not relevant", tone: "neutral" };
  const at = conversationOf(person);
  if (at !== "none") {
    const tone = at === "answered" || at === "call_booked" ? "teal" : "neutral";
    return { label: CONVERSATION_LABEL[at], tone: at === "met" ? "success" : tone };
  }
  if (person.is_new) return { label: "New", tone: "neutral" };
  return { label: "To write", tone: "warning" };
}
