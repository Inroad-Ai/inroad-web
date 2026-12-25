import type { Answer, ChatAction, ChatButton } from "./chat-types";
import { dataFor, isNewAccount } from "./account";
import { INFO } from "./data";
import type { Item, PipelineData, PipelineInfo, PipelineKey } from "./types";
import { resumeStore } from "./own-resume";
import { skillsIn } from "./own-skills";
import type { Message, Work } from "./work";
import { PORTFOLIO, linkAdded } from "./work-settled";
import { cardNow } from "./work-truth";

/** Everything an answer may use. The answers read this and nothing else. */
export interface AskFacts {
  pipeline: PipelineKey;
  data: PipelineData;
  info: PipelineInfo;
  work: Work;
  /** A new account: nobody answered and nothing happened before today. */
  fresh: boolean;
  question: string;
  /** The question in small letters, without the mark at the end. */
  q: string;
  about: string;
  /** The answer before this one, when the question points back to it. */
  talk: string;
  before: string;
  /** Items the question names, or the thing on screen, or what we just talked about. */
  items: Item[];
  /** Messages for the people the question names. */
  messages: Message[];
}

const NO_NAME = /^not |^none$/i;
const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const says = (text: string, word: string) =>
  new RegExp(`(^|[^\\p{L}])${escape(word)}($|[^\\p{L}])`, "iu").test(text);

function namesOf(item: Item): string[] {
  const person = item.person && !NO_NAME.test(item.person) ? item.person : "";
  return [item.name, item.name.split(" ")[0] ?? "", person, person.split(" ")[0] ?? ""].filter(
    (name) => name.length > 2,
  );
}
const named = (items: Item[], text: string) =>
  items.filter((item) => namesOf(item).some((name) => says(text, name)));
const namedMessages = (messages: Message[], text: string) =>
  messages.filter(({ about, draft }) =>
    [about, draft.to, about.split(" ")[0] ?? "", draft.to.replace(/^Dr /, "").split(" ")[0] ?? ""]
      .filter((name) => name.length > 2)
      .some((name) => says(text, name)),
  );

/** Nobody wrote to a new account and nobody said yes, so the example conversation is not there. */
function ownData(pipeline: PipelineKey, work: Work): PipelineData {
  const data = dataFor(pipeline, work);
  if (!isNewAccount(work)) return data;
  return {
    ...data,
    thread: { ...data.thread, who: "", role: "" },
    done: { ...data.done, title: "" },
  };
}

/** The cards say in the chat what they say in the pipeline. */
const withCards = (pipeline: PipelineKey, work: Work): Work => ({
  ...work,
  board: work.board.map((column) => ({
    ...column,
    cards: column.cards.map((card) => cardNow(pipeline, work, column.id, card)),
  })),
});

/** What the jobs ask for: counted in the list of a new account, fixed for the busy example. */
export const skillsOf = ({ work, fresh }: Pick<AskFacts, "work" | "fresh">) =>
  skillsIn(work.items, fresh, resumeStore.get().lines.length > 0).map((skill) =>
    skill.name === PORTFOLIO && linkAdded(work) ? { ...skill, shown: true } : skill,
  );

export function askFacts(
  pipeline: PipelineKey,
  saved: Work,
  question: string,
  about = "",
  before?: Answer,
): AskFacts {
  const work = withCards(pipeline, saved);
  const places = [question, about, before?.list?.rows.map((row) => row.name).join(", ") ?? ""];
  const points = /\b(this|it|they|them|their|both|these|that)\b/i.test(question);
  const from = points || about ? places : places.slice(0, 1);
  const first = from.find(
    (text) => named(work.items, text).length || namedMessages(work.messages, text).length,
  );
  return {
    pipeline,
    data: ownData(pipeline, work),
    fresh: isNewAccount(work),
    info: INFO[pipeline],
    work,
    question,
    q: question
      .trim()
      .toLowerCase()
      .replace(/[?.!]+$/, ""),
    about,
    before: before?.text ?? "",
    talk: points ? (before?.text ?? "").replace(/<\/?b>/g, "") : "",
    items: first ? named(work.items, first) : [],
    messages: first ? namedMessages(work.messages, first) : [],
  };
}

export const answer = (text: string, more: Partial<Answer> = {}): Answer => ({
  steps: [],
  text,
  buttons: [],
  followUps: [],
  known: true,
  ...more,
});
export const button = (label: string, icon: string, action: ChatAction): ChatButton => ({
  label,
  icon,
  action,
});

export const bold = (text: string) => `<b>${text}</b>`;
/** Whether something fits, as a short sentence. The market map keeps the part of the market there. */
export const fitText = (item: Item) =>
  ["Strong", "Good", "Partial"].includes(item.fit) ? `${item.fit} fit` : item.fit;
export const small = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
/** Names of reasons read badly inside a sentence, so they stand in quotes. */
export const quoted = (text: string) => `“${text}”`;
/** "today", "this week", "Thursday" */
export const dueIn = (due: string) =>
  /^(today|tomorrow|this week)$/i.test(due) ? small(due) : due;
/** "today", "this week", "by Thursday" */
export const dueBy = (due: string) => (dueIn(due) === due ? `by ${due}` : small(due));
export const count = (value: number, one: string, many = `${one}s`) =>
  `${value} ${value === 1 ? one : many}`;
export function join(words: string[]): string {
  if (words.length < 2) return words[0] ?? "";
  return `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

export const readList = ({ work, info }: AskFacts) =>
  `Read your ${count(work.items.length, info.unitOne, info.unit)}`;
export const listLink = ({ data }: AskFacts): ChatButton =>
  button(`Open ${data.pageNames.list.toLowerCase()}`, "list", { kind: "page", page: "list" });
export const messageFor = (work: Work, name: string) =>
  work.messages.find((message) => message.about === name || message.draft.to === name);
export const waitingFor = (work: Work, name: string) => {
  const message = messageFor(work, name);
  return message?.status === "waiting" ? message : undefined;
};
export const itemRow = (item: Item) => ({
  name: item.name,
  why: item.why,
  action: { kind: "item" as const, name: item.name },
});
/** How well something fits, best first, from the marks in the list. */
export const fitOf = (item: Item): number => {
  if (item.checks) return item.checks.filter(Boolean).length;
  const [has, all] = (item.skills ?? "").split("/").map(Number);
  if (has && all) return (has / all) * 5;
  return { "You can help": 5, "Same problem": 4, "Same event": 3 }[item.fit] ?? 2;
};
