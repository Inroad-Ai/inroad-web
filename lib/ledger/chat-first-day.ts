import {
  answer,
  bold,
  button,
  count,
  fitOf,
  fitText,
  itemRow,
  join,
  listLink,
  readList,
  small,
} from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer, ChatButton } from "./chat-types";
import { DATA } from "./data";
import type { Item, PipelineKey } from "./types";

/** People and companies that only the busy example talks to. They are in no list. */
const OTHERS: Record<PipelineKey, string[]> = {
  find: ["Nora", "Saltbox", "Tomas"],
  job: ["Mara", "Hamza", "clinic app"],
  meet: ["Hana", "Jonas", "Rafael", "Nadia"],
  map: ["Farah", "Lin Wei", "Clearwell", "Bilal"],
};
const HAPPENED =
  /since friday|last week|2[47] dec|\d+ of \d+ (people |companies |of them )?(answered|said)|answers? (come|came)|said yes|your (call|interview) with|yesterday|told you this|people you asked|due on thursday|the most answers|left out this month/i;

const words = (item: Item) =>
  [item.name, item.name.split(" ")[0], item.person, item.person?.split(" ")[0]].flatMap((name) =>
    name && name.length > 3 && !/^not /i.test(name) ? [name] : [],
  );

/** True when an answer talks about somebody or something this account cannot know yet. */
export function isStrange({ pipeline, work, fresh, q }: AskFacts, found: Answer): boolean {
  if (!fresh) return false;
  const mine = JSON.stringify([
    work.items,
    work.messages.map(({ draft, about }) => [draft, about]),
    work.tasks,
    work.history,
    q,
  ]).toLowerCase();
  const said = JSON.stringify(found);
  const names = [...DATA[pipeline].items.flatMap(words), ...OTHERS[pipeline]];
  return (
    names.some((name) => said.includes(name) && !mine.includes(name.toLowerCase())) ||
    HAPPENED.test(said)
  );
}

const best = ({ work }: AskFacts) =>
  [...work.items].sort((one, two) => fitOf(two) - fitOf(one)).slice(0, 5);

const readNext = ({ work, info }: AskFacts): ChatButton[] => {
  const waiting = work.messages.find((message) => message.status === "waiting");
  return waiting
    ? [button(`Read the ${info.draftWord}`, "mail", { kind: "message", id: waiting.id })]
    : [];
};

function whoFirst(facts: AskFacts): Answer {
  const rows = best(facts);
  const waiting = facts.work.messages.find((message) => message.status === "waiting");
  const top = rows.find((item) => item.name === waiting?.about) ?? rows[0];
  if (!top) return nothing(facts);
  const how = facts.pipeline === "map" ? "" : ` ${fitText(top)}.`;
  return answer(
    `Start with ${bold(top.name)}. ${top.why}.${how}${
      waiting && waiting.about === top.name
        ? ` The ${facts.info.draftWord} to ${waiting.draft.to} is written and waits for you.`
        : ""
    }`,
    {
      steps: [readList(facts), "Put the best fit first"],
      list: { title: "The best ones on your list", rows: rows.map(itemRow) },
      buttons: [...readNext(facts), listLink(facts)],
      followUps: ["How do we choose?"],
    },
  );
}

function toDo(facts: AskFacts): Answer {
  const next = facts.work.tasks.find((task) => !task.done);
  return next
    ? answer(`Next is ${bold(next.title)}. Nothing has a last day yet.`, {
        steps: ["Read your tasks"],
        buttons: [button("Open your tasks", "check", { kind: "page", page: "tasks" })],
      })
    : nothing(facts);
}

const outNow = ({ work }: AskFacts) => work.messages.filter(({ status }) => status === "sent");

/** Nobody can have answered on the first day, so we say what went out instead. */
function nobody(facts: AskFacts): Answer {
  const out = outNow(facts);
  const { info } = facts;
  return answer(
    out.length
      ? `Nobody answered yet. You sent ${bold(count(out.length, info.draftWord))} today, to ${join(out.map(({ draft }) => draft.to))}. An answer often takes a few days.`
      : `Nobody answered yet, because no ${info.draftWord} is out. You started today.`,
    {
      steps: ["Read your messages"],
      buttons: out.length ? [listLink(facts)] : [...readNext(facts), listLink(facts)],
      followUps: ["What should I do first?"],
    },
  );
}

function leftOut(facts: AskFacts): Answer {
  const { never } = facts.data.rules;
  return answer(
    `We leave out what you do not want: ${join(never.map(small))}. The rest did not fit as well as the ${bold(count(facts.work.items.length, facts.info.unitOne, facts.info.unit))} on your list.`,
    {
      steps: ["Read how we choose"],
      buttons: [button("Change how we choose", "filter", { kind: "page", page: "rules" })],
      followUps: ["How do we choose?"],
    },
  );
}

function soFar(facts: AskFacts): Answer {
  const { work, info } = facts;
  const waiting = work.messages.filter((message) => message.status === "waiting").length;
  const out = outNow(facts).length;
  const parts = [
    `${bold(count(work.items.length, info.unitOne, info.unit))} on your list`,
    ...(waiting ? [`${count(waiting, info.draftWord)} to read`] : []),
    ...(out ? [`${count(out, info.draftWord)} sent`] : []),
  ];
  return answer(
    `You started today. So far there ${work.items.length === 1 ? "is" : "are"} ${join(parts)}. Tomorrow we look again.`,
    {
      steps: [readList(facts), "Read your messages"],
      list: { title: "Found today", rows: best(facts).map(itemRow) },
      buttons: [...readNext(facts), listLink(facts)],
    },
  );
}

function nothing(facts: AskFacts): Answer {
  return answer(
    `There is nothing to say about that yet, because you started today. I can tell you about the ${facts.info.unit} on your list and how we chose them.`,
    {
      steps: [readList(facts)],
      buttons: [listLink(facts)],
      followUps: ["What should I do first?", "How do we choose?"],
    },
  );
}

const TALKS =
  /interview|\bcall\b|other side|weakest|add a short story|(they|them) (really )?(want|ask)|not say|warmer|answer too long|another way to answer/;

/** The questions whose answer is only that nothing happened yet, or what we found today. */
export function firstDayAnswer(facts: AskFacts): Answer | null {
  const { q, pipeline, items } = facts;
  if (!facts.fresh) return null;
  if (
    /^(who|which \w+) should i (write|send|meet|talk|ask|go)|^who .*first|(best|top) (one|five|three)/.test(
      q,
    )
  )
    return whoFirst(facts);
  if (
    /answered|repl(y|ies)|\bchance|works best|lose most|who should i remind|owe|said yes|\bspeed\b/.test(
      q,
    )
  )
    return nobody(facts);
  if (pipeline !== "map" && /left out|leave out|missing in/.test(q)) return leftOut(facts);
  if (/what (changed|happened)|did you find|find today|what is new|new today|by week/.test(q))
    return pipeline === "map" && items.length ? null : soFar(facts);
  if (pipeline === "map" && /missing in/.test(q))
    return answer(
      "Every company here comes from a page that anybody can read. Companies without a page of their own are missing.",
      {
        steps: [readList(facts)],
        buttons: [button("Add one you know", "plus", { kind: "page", page: "list" })],
      },
    );
  if (/closes next|what is next/.test(q) && pipeline !== "job") return toDo(facts);
  if (TALKS.test(q)) return nobody(facts);
  return null;
}

/** What we say when every other answer is about things that only the busy example has. */
export const notYet = (facts: AskFacts): Answer =>
  /chart|report|one line|should i change/.test(facts.q) ? soFar(facts) : nothing(facts);
