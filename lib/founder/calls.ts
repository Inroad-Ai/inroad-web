/** What the founder's call and new customer pages say. Pure, so each line is testable. */

import type { FounderCall, FounderLearnt, StepKey } from "./calls-api";

export const STEP_LABEL: Record<StepKey, string> = {
  found: "Found",
  sent: "Email sent",
  answered: "Answered",
  call: "Call",
  won: "Said yes",
};

const dayMonth = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export function timelineSteps(call: Pick<FounderCall, "timeline">) {
  return call.timeline.map((step) => ({
    key: step.key,
    date: dayMonth(step.at),
    label: STEP_LABEL[step.key],
    detail: step.detail ?? "",
  }));
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];

export function customerLine(position: number | null): string {
  if (!position) return "";
  const word = ORDINALS[position - 1];
  return word ? `Your ${word} customer.` : `Customer number ${position}.`;
}

export interface Fact {
  value: string;
  label: string;
}

const plural = (count: number, word: string) => `${count} ${count === 1 ? word : `${word}s`}`;

/** Only what we really hold: a missing number leaves its tile out. */
export function cameOfIt(
  call: Pick<FounderCall, "days_to_yes" | "messages_sent" | "deal">,
): Fact[] {
  return [
    ...(call.days_to_yes === null
      ? []
      : [{ value: plural(call.days_to_yes, "day"), label: "From found to yes" }]),
    ...(call.messages_sent
      ? [{ value: plural(call.messages_sent, "email"), label: "Sent by you" }]
      : []),
    ...(call.deal?.agreed ? [{ value: call.deal.agreed, label: "What they agreed to" }] : []),
  ];
}

/** The first name of who was spoken with; a company with no named person keeps its name. */
export function contactName(call: Pick<FounderCall, "name" | "named_buyer" | "company">): string {
  return call.named_buyer ? (call.name.trim().split(/\s+/)[0] ?? call.name) : call.company;
}

/** Short messages the founder reads, changes and sends themself. */
export function thankYouText(call: Pick<FounderCall, "name" | "named_buyer" | "company">): string {
  const hello = call.named_buyer ? `Hi ${contactName(call)},` : "Hi,";
  return `${hello}\n\nThank you for saying yes. I will send you how to get started next.`;
}

export function askSentenceText(
  call: Pick<FounderCall, "name" | "named_buyer" | "company" | "product_name">,
): string {
  const hello = call.named_buyer ? `Hi ${contactName(call)},` : "Hi,";
  return `${hello}\n\nCould you write one sentence about what ${call.product_name} does for you, for our website?`;
}

export function teamText(call: Pick<FounderCall, "company" | "days_to_yes" | "deal">): string {
  const took =
    call.days_to_yes === null ? "" : ` ${plural(call.days_to_yes, "day")} after we found them.`;
  const agreed = call.deal?.agreed ? ` ${call.deal.agreed}.` : "";
  return `${call.company} said yes.${took}${agreed}`;
}

/** How one kind of customer has answered so far, in one line. */
export function kindLine(kind: NonNullable<FounderLearnt["kinds"]>[number]): string {
  const parts = [`${kind.answered} of ${kind.written} answered`, `${kind.said_yes} said yes`];
  if (kind.days_to_answer !== null && kind.days_to_answer !== undefined) {
    parts.push(
      kind.days_to_answer === 0
        ? "they answer the same day"
        : `about ${plural(kind.days_to_answer, "day")} to answer`,
    );
  }
  return `${parts.join(", ")}.`;
}
