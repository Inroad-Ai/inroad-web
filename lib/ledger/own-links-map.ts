import { workStore } from "./work";
import type { Work } from "./work";
import { firstMessage } from "./draft-own";
import { addDraft } from "./own-work";
import type { Item } from "./types";

export interface LinkTopic {
  name: string;
  x: number;
  y: number;
}
export interface LinkPerson {
  name: string;
  x: number;
  y: number;
  topic: string;
}

export const LINK_TOPICS: LinkTopic[] = [
  { name: "Same problem", x: 65, y: 26 },
  { name: "You can help", x: 52, y: 70 },
  { name: "Karachi", x: 34, y: 61 },
  // Takes the place of a city, school or event that only the example person shares.
  { name: "Climate", x: 34, y: 61 },
  { name: "Same event", x: 37, y: 37 },
  { name: "Same school", x: 24, y: 27 },
  { name: "Data quality", x: 47, y: 19 },
];

/** Far enough apart that no name covers another one on a phone, 350 by 560. */
const PLACES: LinkPerson[] = [
  { name: "Daniel Osei", x: 87, y: 16, topic: "Same problem" },
  { name: "Rafael Lima", x: 88, y: 37, topic: "Same problem" },
  { name: "Ines Calder", x: 88, y: 55, topic: "Same problem" },
  { name: "Mei Tanaka", x: 74, y: 87, topic: "You can help" },
  { name: "Amara Obi", x: 50, y: 90, topic: "You can help" },
  { name: "Grace Lin", x: 27, y: 90, topic: "You can help" },
  { name: "Hana Yousaf", x: 12, y: 68, topic: "Karachi" },
  { name: "Leila Farouk", x: 12, y: 40, topic: "Same event" },
  { name: "Sofia Marin", x: 14, y: 14, topic: "Same school" },
  { name: "Yusuf Demir", x: 38, y: 8, topic: "Data quality" },
  { name: "Jonas Weber", x: 62, y: 8, topic: "Data quality" },
];
const FREE = [
  { x: 88, y: 73 },
  { x: 12, y: 54 },
];

/** Puts the people on the picture. Whoever has no room is named in the list only. */
export function placePeople(items: Item[]): { shown: LinkPerson[]; more: Item[] } {
  const known = PLACES.flatMap((place) => {
    const item = items.find((entry) => entry.name === place.name);
    return item ? [item.fit === "Climate" ? { ...place, topic: item.fit } : place] : [];
  });
  const rest = items.filter((item) => !PLACES.some((place) => place.name === item.name));
  const free = [...FREE];
  const more: Item[] = [];
  const added = rest.flatMap((item) => {
    const topic = LINK_TOPICS.find((entry) => entry.name === item.fit);
    const spot = topic ? free.shift() : undefined;
    if (!topic || !spot) {
      more.push(item);
      return [];
    }
    return [{ name: item.name, ...spot, topic: topic.name }];
  });
  return { shown: [...known, ...added], more };
}

/** What a person can share with somebody they add. */
export const topicsToShare = (own: boolean) =>
  LINK_TOPICS.filter(({ name }) => name !== (own ? "Karachi" : "Climate"));

export const topicOf = (item: Item, shown: LinkPerson[]) =>
  shown.find((person) => person.name === item.name)?.topic ?? item.fit;

export interface PersonStep {
  label: string;
  icon: string;
  page: "reply" | "prep" | "write";
  messageId?: string;
}

/** The one thing to do next with a person. */
export function personStep(work: Work, item: Item): PersonStep {
  if (item.stage === "Answered") return { label: "Read the answer", icon: "chat", page: "reply" };
  if (item.stage === "Call booked")
    return { label: "Prepare the call", icon: "cal2", page: "prep" };
  const message = work.messages.find((entry) => entry.about === item.name);
  if (message) {
    return { label: "Read the message", icon: "mail", page: "write", messageId: message.id };
  }
  return { label: "Write a message", icon: "edit", page: "write" };
}

/** Writes a first message to someone and returns its id. */
export function writeTo(item: Item): string {
  const waiting = workStore("meet")
    .get()
    .messages.find((entry) => entry.about === item.name);
  if (waiting) return waiting.id;
  const id = `to-${item.id}`;
  const draft = firstMessage("meet", { name: item.name, sub: item.why });
  addDraft("meet", { id, about: item.name, why: item.why, draft });
  return id;
}

export function bestWay(item: Item): string {
  if (item.stage === "Met") return "You have met. A short thank you keeps the door open.";
  return item.sure === "Says so"
    ? "They say in public that they are happy to talk."
    : "We found no sign that they like messages. Keep it short.";
}
