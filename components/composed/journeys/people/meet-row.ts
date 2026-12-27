import type { Conversation, MeetPerson } from "@/lib/api-client/meet-people";
import { reachOf } from "@/lib/data/email-rule";
import { notNowOf } from "@/lib/data/meet-list";
import { conversationOf, isNotRelevant } from "@/lib/data/meet-people-view";

export function bestWay(person: MeetPerson): string {
  const { label } = reachOf(person);
  return label === "Not found" ? "No email yet" : label;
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
  if (notNowOf(person)) return { label: "Not now", tone: "neutral" };
  const at = conversationOf(person);
  if (at !== "none") {
    const tones = {
      written: "warning",
      sent: "neutral",
      answered: "teal",
      call_booked: "teal",
      met: "success",
    } as const;
    return { label: CONVERSATION_LABEL[at], tone: tones[at] };
  }
  if (person.is_new) return { label: "New", tone: "neutral" };
  return { label: "To write", tone: "neutral" };
}
