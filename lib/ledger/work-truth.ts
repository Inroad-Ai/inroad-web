import { isNewAccount } from "./account";
import { DATA } from "./data";
import { AUTO } from "./task-plans";
import type { BoardCard, PipelineKey, WeekDay } from "./types";
import type { Message, Work } from "./work";
import { threadOfCard } from "./work-keep";
import { ANSWER, REMINDER } from "./work-letters";
import { goesAt, laterDay, letterState } from "./work-links";
import { MAIN } from "./work-threads";

const timeOf = (work: Work, id: string) =>
  goesAt(work.messages.find((message) => message.id === id)?.sendAt ?? "");

/** What a card says at this moment, read from the messages and answers that belong to it. */
export function cardNow(
  pipeline: PipelineKey,
  work: Work,
  columnId: string,
  card: BoardCard,
): BoardCard {
  const says = (id: string, sent: string, planned: string, tone = ""): BoardCard | null => {
    const state = letterState(work, id);
    if (state === "sent") return { ...card, sub: sent, tone };
    return state === "planned" ? { ...card, sub: `${planned} ${timeOf(work, id)}`, tone } : null;
  };
  const place = work.board.findIndex((column) => column.id === columnId);
  if (place === 0 && letterState(work, card.id) === "planned")
    return { ...card, sub: `Goes ${timeOf(work, card.id)}`, tone: "" };
  if (place === 1)
    return says(`${REMINDER}${card.id}`, "Reminder sent today", "Reminder goes") ?? card;
  if (card.id === "hana-yousaf")
    return says("notes-hana-yousaf", "You sent the notes", "Your notes go", "gr") ?? card;
  if (columnId !== "answered") return card;
  if (threadOfCard(pipeline, card) !== MAIN)
    return says(`${ANSWER}${card.id}`, "You answered today", "Your answer goes") ?? card;
  if (!work.replySent) return card;
  return { ...card, sub: answerSaid(work), tone: "" };
}

const answerSaid = (work: Work) =>
  work.replySent === "Sent" ? "You answered today" : `Your answer goes ${goesAt(work.replySent)}`;

interface AutoLink {
  card?: string;
  item?: string;
}
const AUTO_LINKS: Record<string, AutoLink> = {
  "Remind Tomas if nothing comes": { card: "larkspur-hotels" },
  "Remind Ivy at Marlow": { card: "marlow-energy" },
  "Remind Dr Lin Wei": { card: "dr-lin-wei" },
  "Remind you about Jonas": { item: "Jonas Weber" },
  "Watch Clover Studio for a new date": { item: "Clover Studio" },
};

export interface AutoTask {
  title: string;
  when: string;
  /** The message the person gave a time to. It wins over the time we picked. */
  planned?: Message;
}

const DAILY = /^(Look for|Compare) /;

/** What we do by ourselves, as long as it still has a point. */
export function autosNow(pipeline: PipelineKey, work: Work): AutoTask[] {
  if (isNewAccount(work)) return AUTO[pipeline].filter(({ title }) => DAILY.test(title));
  return AUTO[pipeline].flatMap((auto): AutoTask[] => {
    const { card, item } = AUTO_LINKS[auto.title] ?? {};
    if (item) {
      if (!work.items.some((entry) => entry.name === item)) return [];
      if (!auto.title.startsWith("Remind you")) return [auto];
      const day = laterDay(pipeline, work, item);
      return day ? [{ ...auto, when: day }] : [];
    }
    if (!card) return [auto];
    const state = letterState(work, `${REMINDER}${card}`);
    if (state === "sent" || state === "dropped") return [];
    if (!work.board[1]?.cards.some((entry) => entry.id === card)) return [];
    const planned = work.messages.find(
      (message) => message.id === `${REMINDER}${card}` && message.status === "scheduled",
    );
    return [planned ? { ...auto, when: planned.sendAt, planned } : auto];
  });
}

interface DayLink {
  item?: string;
  /** What stands there once it is done. */
  done?: (work: Work) => string;
}
const replied =
  (who: string): DayLink["done"] =>
  (work) => {
    if (!work.replySent) return "";
    return work.replySent === "Sent"
      ? `You answered ${who}`
      : `Your answer to ${who} goes ${goesAt(work.replySent)}`;
  };
const sent =
  (id: string, text: string): DayLink["done"] =>
  (work) =>
    letterState(work, id) === "sent" ? text : "";

const DAYS: Record<PipelineKey, Record<string, DayLink>> = {
  find: {
    Mon: { item: "Harbor Health", done: replied("Priya") },
    Wed: { item: "Kestrel Travel" },
  },
  job: {
    Mon: { item: "Quayside Tools", done: replied("Mara") },
    Wed: { item: "Clover Studio" },
    Thu: { item: "Saffron Health" },
    Fri: { item: "Beacon Maps", done: sent("offer-yes", "You said yes to Beacon Maps") },
  },
  meet: {
    Mon: { item: "Daniel Osei", done: replied("Daniel") },
    Tue: { item: "Hana Yousaf", done: sent("notes-hana-yousaf", "You sent Hana the link") },
    Wed: { item: "Rafael Lima" },
    Fri: { item: "Daniel Osei" },
  },
  map: { Mon: { done: replied("Farah") } },
};

const dayOf = (sendAt: string) =>
  sendAt.startsWith("Today") ? "Mon" : sendAt.startsWith("Tomorrow") ? "Tue" : sendAt.slice(0, 3);

export interface DayNow extends WeekDay {
  done: boolean;
}

/** The week on Home: what is done says so, what was left out is gone, what is planned joins. */
export function weekNow(pipeline: PipelineKey, work: Work, week = DATA[pipeline].week): DayNow[] {
  const fresh = isNewAccount(work);
  return week.map((entry) => {
    const day = entry.day.slice(0, 3);
    const link = fresh ? undefined : DAYS[pipeline][day];
    const left = link?.item && !work.items.some((item) => item.name === link.item);
    const done = left ? "" : (link?.done?.(work) ?? "");
    const planned = work.messages
      .filter((message) => message.status === "scheduled" && dayOf(message.sendAt) === day)
      .map(({ id, draft, sendAt }) => {
        const word = id.startsWith(REMINDER) ? "Reminder" : "Message";
        return `${word} to ${draft.to}, ${sendAt.split(" ").at(-1) ?? ""}`;
      });
    const text = [left ? "" : done || entry.text, ...planned].filter(Boolean).join(". ");
    return { ...entry, text, tone: done || left ? "" : entry.tone, done: Boolean(done) };
  });
}
