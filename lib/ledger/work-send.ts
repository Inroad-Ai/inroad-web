import type { AppName } from "./connections-data";
import { mailApp, stateOf } from "./connections-store";
import type { Connections } from "./connections-store";
import type { Settings } from "./settings-store";
import type { Draft } from "./types";
import type { Work } from "./work";
import type { Answer } from "./work-reply";

/** The end of every message: the thank you line, the name and the extra line, without empty ones. */
export const endLines = (settings: Pick<Settings, "signOff" | "name" | "line">): string[] =>
  [settings.signOff, settings.name, settings.line].map((line) => line.trim()).filter(Boolean);

export const endText = (settings: Pick<Settings, "signOff" | "name" | "line">) =>
  endLines(settings).join("\n");

/** Who gets it, in every way the person could have written them down. */
export interface Receiver {
  id: string;
  kind: "message" | "answer";
  names: string[];
  email: string;
  /** No public address: the person sends it from their form or profile. */
  byHand: boolean;
}

const companyIn = (role: string) => role.split(", ").at(-1) ?? "";

export const receiverOf = (id: string, about: string, draft: Draft): Receiver => ({
  id,
  kind: "message",
  names: [draft.to, about, companyIn(draft.role)],
  email: draft.email,
  byHand: !draft.email,
});

export const threadReceiver = (id: string, who: string, role: string): Receiver => ({
  id,
  kind: "answer",
  names: [who, companyIn(role)],
  email: "",
  byHand: false,
});

const plain = (text: string) => text.trim().toLowerCase();

/** The line of the left out list that names this person or company, or empty. */
export function leftOutBy(leaveOut: string[], receiver: Pick<Receiver, "names" | "email">): string {
  const names = receiver.names.map(plain).filter(Boolean);
  const email = plain(receiver.email);
  return (
    leaveOut.find((entry) => {
      const [first = "", ...rest] = entry.split(",").map(plain);
      const emails = [first, ...rest].filter((part) => part.includes("@"));
      const isTheirs = (part: string) =>
        email === part || (part.startsWith("@") && email.endsWith(part));
      if (emails.some(isTheirs)) return true;
      return names.includes(first) || names.includes(plain(entry));
    }) ?? ""
  );
}

export const TODAY = "Today";
/** The preview always runs on a Monday. */
const NEXT_DAYS = ["Tomorrow", "Wednesday", "Thursday", "Friday"];

const dayOf = (sendAt: string) => sendAt.split(" ")[0] || TODAY;

export interface SendState {
  settings: Settings;
  connections: Connections;
  work: Work;
  answers: Record<string, Answer>;
}

/** How many leave from the person's email on one day, without the one that is about to go. */
export function countOn(state: SendState, day: string, except?: Receiver): number {
  const leaves = (status: string, sendAt: string) =>
    (status === "sent" && day === TODAY) || (status === "scheduled" && dayOf(sendAt) === day);
  const messages = state.work.messages.filter(
    (entry) =>
      entry.draft.email &&
      leaves(entry.status, entry.sendAt) &&
      !(except?.kind === "message" && except.id === entry.id),
  );
  const answers = Object.entries(state.answers).filter(
    ([id, answer]) =>
      leaves(answer.status, answer.sendAt) && !(except?.kind === "answer" && except.id === id),
  );
  return messages.length + answers.length;
}

export type SendStop =
  | { kind: "left"; entry: string }
  | { kind: "email"; connected: boolean; app: AppName }
  | { kind: "limit"; most: number; day: string; next: string };

/** Why a message may not leave now or at the asked time. Null means it may. */
export function sendStop(state: SendState, receiver: Receiver, sendAt = ""): SendStop | null {
  const entry = leftOutBy(state.settings.leaveOut, receiver);
  if (entry) return { kind: "left", entry };
  if (receiver.byHand) return null;

  const mail = mailApp(state.connections);
  const link = stateOf(state.connections, mail);
  if (link !== "on") return { kind: "email", connected: link === "broken", app: mail.name };

  const most = state.settings.dayMost;
  const full = (day: string) => countOn(state, day, receiver) >= most;
  const day = dayOf(sendAt);
  if (!full(day)) return null;
  const next = NEXT_DAYS.find((entryDay) => entryDay !== day && !full(entryDay));
  return { kind: "limit", most, day, next: next ? `${next} 09:00` : "" };
}
