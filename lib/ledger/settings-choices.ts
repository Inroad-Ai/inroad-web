import { DATA } from "./data";
import { clockIn } from "./rules-clock";
import type { PipelineKey } from "./types";
import type { Settings, TeamPerson } from "./settings-store";

export const timeIn = (city: string, now: Date): string => `${city}, ${clockIn(city, now)}`;

export const LANGUAGES = ["English", "Urdu", "German", "Spanish", "French"];
export const UNDO_TIMES = ["10 seconds", "30 seconds", "1 minute"];
export const DAY_MOST = [10, 20, 40];

export const LIMITS: Record<PipelineKey, string[]> = {
  find: ["2 companies a day", "10 companies a day", "25 companies a day"],
  job: ["2 jobs a day", "10 jobs a day", "25 jobs a day"],
  meet: ["2 people a day", "5 people a day", "10 people a day"],
  map: ["The 2 biggest changes", "All changes"],
};

const NORMAL_TOAST = 6000;
const UNDO_TOAST = 12_000;
const UNDO_MS: Record<string, number> = {
  "10 seconds": 10_000,
  "30 seconds": 30_000,
  "1 minute": 60_000,
};

/** A sent message stays open for undo as long as the person chose. Other notes leave sooner. */
export function toastTime(text: string, undoTime: string, canUndo: boolean): number {
  if (/^(Sent|Goes) to /.test(text)) return UNDO_MS[undoTime] ?? UNDO_TOAST;
  return canUndo ? UNDO_TOAST : NORMAL_TOAST;
}

export interface Plan {
  name: Settings["plan"];
  price: string;
  read: number;
  write: number;
  people: string;
}

export const PLANS: Plan[] = [
  { name: "Free", price: "$0 a month", read: 50, write: 10, people: "Only you" },
  { name: "Starter", price: "$29 a month", read: 500, write: 60, people: "You and 2 more people" },
  { name: "Team", price: "$79 a month", read: 2000, write: 300, people: "Up to 10 people" },
];

export const CARDS = ["Visa, ends in 4242", "Mastercard, ends in 4444", "Pay by bank transfer"];

export interface PlanUse {
  read: number;
  written: number;
}

/** What this month used so far, from the same numbers as Home and Reports. */
export function planUse(
  pipeline: PipelineKey,
  river: { count: number }[] = DATA[pipeline].river,
): PlanUse {
  return { read: river[0]?.count ?? 0, written: river[2]?.count ?? 0 };
}

/** "You and Omar Siddiqui": who can open the lists. An invite that waits does not count. */
export const whoReads = (people: TeamPerson[]): string => {
  const names = people.filter((person) => !person.waiting).map((person) => person.name);
  const last = names.at(-1);
  return last ? `${["You", ...names.slice(0, -1)].join(", ")} and ${last}` : "Only you";
};

export function planAdvice(use: PlanUse, plan: Plan): string {
  const share = Math.max(use.read / plan.read, use.written / plan.write);
  if (share >= 1)
    return "You used all of this plan. We wait until next month, or you take a larger one.";
  if (share > 0.7)
    return "You are close to the end of your plan. A larger one gives you more room.";
  if (share > 0.2) return "You use about half of your plan. No need to change it.";
  const smaller = PLANS[PLANS.findIndex((entry) => entry.name === plan.name) - 1];
  if (!smaller) return "You use a small part of your plan. There is a lot left.";
  return use.read <= smaller.read && use.written <= smaller.write
    ? "You use a small part of your plan. A smaller one may be enough."
    : `You use a small part of your plan, but more than ${smaller.name} gives you. No need to change it.`;
}

export const ROLES: { key: TeamPerson["role"]; label: string; can: string }[] = [
  { key: "read", label: "Can read", can: "Can read your lists and reports" },
  { key: "comment", label: "Can comment", can: "Can read and comment" },
  { key: "write", label: "Can write", can: "Can read, comment and write drafts" },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Checks a new invite. Returns what is wrong in plain words, or nothing. */
export function inviteProblem(email: string, people: TeamPerson[]): string {
  if (!EMAIL.test(email)) return "This does not look like an email. It needs an @ and a dot.";
  if (people.some((person) => person.email.toLowerCase() === email.toLowerCase()))
    return "This person is already on your list.";
  return "";
}

/** "omar.siddiqui@mail.example" gives "Omar Siddiqui". */
export const nameFromEmail = (email: string) =>
  (email.split("@")[0] ?? email)
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
