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
  messageFor,
  readList,
  small,
  waitingFor,
} from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer, ChatButton } from "./chat-types";
import type { Item } from "./types";
import { ANSWER, REMINDER, THANKS } from "./work-letters";

const open = (item: Item): ChatButton =>
  button(`Open ${item.name}`, "right", { kind: "item", name: item.name });

/** The next message that makes sense for where an item is now. */
function writeButton({ work, info }: AskFacts, item: Item): ChatButton {
  const waiting = waitingFor(work, item.name);
  if (waiting)
    return button(`Read the ${info.draftWord}`, "mail", { kind: "message", id: waiting.id });
  const column = work.board.findIndex((entry) =>
    entry.cards.some((card) => card.name === item.name),
  );
  const letter = (label: string, start: string) =>
    button(label, "edit", { kind: "message", id: `${start}${item.id}` });
  if (column === 1) return letter("Write a reminder", REMINDER);
  if (column > 1 && column < work.board.length - 1) return letter("Write an answer", ANSWER);
  if (column > 1) return letter("Write a thank you", THANKS);
  return button(`Write to ${item.name}`, "edit", {
    kind: "write",
    names: [item.name],
    why: item.why,
  });
}

/** What to do with an item now, in words and as a button. */
export function nextStep(facts: AskFacts, item: Item): { text: string; button: ChatButton } {
  const { board } = facts.work;
  const column = board.findIndex((entry) => entry.cards.some((card) => card.name === item.name));
  const card = board[column]?.cards.find((entry) => entry.name === item.name);
  const text = waitingFor(facts.work, item.name)
    ? `The ${facts.info.draftWord} to ${bold(item.name)} is written. Read it, then send it or change it.`
    : column === 1
      ? `${bold(item.name)} has not answered yet. Send one short reminder.`
      : column === 2
        ? `${bold(item.name)} answered you. Write back while they still remember you.`
        : column > 2 && column === board.length - 1
          ? `Send ${bold(item.name)} a short thank you. It keeps the talk open.`
          : column > 2
            ? `${bold(item.name)} is next: ${card?.sub ?? ""}. Get ready for it.`
            : `Nobody has written to ${bold(item.name)} yet. Start with this: ${small(item.why)}.`;
  return { text, button: writeButton(facts, item) };
}

export function missingChecks({ data }: AskFacts, item: Item): string[] {
  if (item.checks) return data.checks.filter((_, index) => !item.checks?.[index]);
  return item.missing && item.missing !== "Nothing" ? [item.missing] : [];
}

function factsOf(item: Item): [string, string][] {
  const all: [string, string | undefined][] = [
    ["What it is", item.sub],
    ["Why", item.why],
    ["Fit", item.fit],
    ["Person", item.person],
    ["Email", item.emailState],
    ["Closes", item.closes],
    ["Missing", item.missing],
    ["Open to talk", item.sure],
    ["How to reach", item.way],
    ["Started", item.started],
    ["People", item.people],
    ["Money", item.change],
    ["Now", item.stage],
  ];
  return all.flatMap(([name, value]) => (value ? [[name, value] as [string, string]] : []));
}

function compare(facts: AskFacts): Answer | null {
  const [first, second] = facts.items;
  if (!first || !second || !/compare|better|differ|\bor\b|\bversus\b|\bvs\b/.test(facts.q))
    return null;
  const other = new Map(factsOf(second));
  const [a, b] = [fitOf(first), fitOf(second)];
  const best = a === b ? null : a > b ? first : second;
  return answer(
    best
      ? `${bold(best.name)} fits you better. ${best.why}.`
      : `Both fit equally well. ${bold(first.name)}: ${small(first.why)}. ${bold(second.name)}: ${small(second.why)}.`,
    {
      steps: [`Read ${first.name}`, `Read ${second.name}`],
      table: {
        title: "Side by side",
        head: ["", first.name, second.name],
        rows: factsOf(first).map(([name, value]) => [name, value, other.get(name) ?? "Not known"]),
      },
      buttons: [open(best ?? first), listLink(facts)],
      followUps: [`What could go wrong with ${(best ?? first).name}?`],
    },
  );
}

function saidYes(facts: AskFacts): Answer | null {
  const { done } = facts.data;
  const item = facts.items.find((entry) => done.title.includes(entry.name));
  if (!item || !/say yes|said yes|\byes\b|the offer|work out|happen(ed)?\b/.test(facts.q))
    return null;
  return answer(
    `${bold(item.name)}: ${small(item.why)}. In their own words: “${done.quote.text}”`,
    {
      steps: [`Read your history with ${item.name}`, "Listened for what they said"],
      list: {
        title: "How it went",
        rows: done.steps.map((step) => ({ name: step.title, why: `${step.when}. ${step.detail}` })),
      },
      buttons: [button("See how it happened", "right", { kind: "page", page: "done" })],
      followUps: [`Find more like ${item.name}`, "Which reason gets answers?"],
    },
  );
}

function noAnswer(facts: AskFacts): Answer | null {
  const item = facts.items[0];
  if (!item || !/(not|n't|no) (answer|repl)|silent|quiet|remind/.test(facts.q)) return null;
  const card = facts.work.board[1]?.cards.find((entry) => entry.name === item.name);
  const who = item.person && !item.person.startsWith("Not") ? item.person : item.name;
  if (!card)
    return answer(
      `${bold(item.name)} is not waiting for an answer to us. Now: ${small(item.stage ?? "new")}.`,
      { steps: [`Read ${item.name}`], buttons: [writeButton(facts, item), open(item)] },
    );
  return answer(
    `Nobody can know for sure. What we see: we wrote to ${bold(who)} ${card.when} ago. ${card.sub}. A short reminder with one new fact is the usual next step.`,
    {
      steps: [`Read what we sent to ${who}`, "Compared how long others took"],
      chart: {
        title: "Days others took to answer",
        bars: facts.data.report.speed.bars.map((bar) => ({ ...bar, total: 9 })),
      },
      buttons: [
        button(`Write a reminder to ${who}`, "edit", {
          kind: "message",
          id: `${REMINDER}${item.id}`,
        }),
        open(item),
      ],
      followUps: ["Who else should I remind?"],
    },
  );
}

function whyNot(facts: AskFacts): Answer | null {
  const item = facts.items[0];
  if (
    !item ||
    !/why not|go wrong|risk|weak (spot|side)|good (place|fit|idea)|careful/.test(facts.q)
  )
    return null;
  const missing = missingChecks(facts, item);
  const worries = [
    ...missing.map((name) =>
      item.checks ? `it does not meet “${name}”` : `they ask for ${small(name)}`,
    ),
    ...(item.emailState && !["Verified", "Published"].includes(item.emailState)
      ? [`the email is ${item.emailState === "None" ? "missing" : small(item.emailState)}`]
      : []),
    ...(item.daysLeft !== undefined && item.daysLeft < 7 ? [`it closes on ${item.closes}`] : []),
    ...(item.sure === "Not known" ? ["we do not know if they are open to talk"] : []),
  ];
  const good = `${item.why}. ${fitText(item)}.`;
  const asksGood = /good (place|fit|idea)/.test(facts.q);
  return answer(
    worries.length
      ? `${asksGood && !missing.length ? `Yes, ${bold(item.name)} is a good one` : `${bold(item.name)} is still on your list`}: ${small(good)} Be careful with ${count(worries.length, "thing")}: ${join(worries)}.`
      : `${asksGood ? "Yes. " : ""}I found nothing against ${bold(item.name)}. ${good}`,
    {
      steps: [`Read ${item.name}`, "Checked it against your rules"],
      buttons: [open(item), writeButton(facts, item)],
      followUps: ["How do we choose?"],
    },
  );
}

function similar(facts: AskFacts): Answer | null {
  const item = facts.items[0];
  if (!item || /(sound|look|would|write) (it )?like/.test(facts.q)) return null;
  if (!/\blike\b|similar|same kind/.test(facts.q)) return null;
  const words = new Set(
    `${item.sub.split(",")[0]} ${item.why}`.toLowerCase().match(/[a-z]{4,}/g) ?? [],
  );
  const score = (other: Item) =>
    (other.fit === item.fit ? 1 : 0) +
    (`${other.sub} ${other.why}`.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((word) =>
      words.has(word),
    ).length;
  const near = facts.work.items
    .filter((other) => other.id !== item.id && score(other) > 1)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 4);
  if (!near.length)
    return answer(`Nothing on your list is close to ${bold(item.name)}. We can look for more.`, {
      steps: [readList(facts)],
      buttons: [button(facts.data.verbs.more, "search", { kind: "panel", panel: "more" })],
    });
  return answer(
    `Closest to ${bold(item.name)}: ${join(near.slice(0, 2).map((other) => bold(other.name)))}.`,
    {
      steps: [readList(facts), `Compared them with ${item.name}`],
      list: { title: `Like ${item.name}`, rows: near.map(itemRow) },
      buttons: [button(facts.data.verbs.more, "search", { kind: "panel", panel: "more" })],
      followUps: near[0] ? [`Compare ${item.name} and ${near[0].name}`] : [],
    },
  );
}

function writeTo(facts: AskFacts): Answer | null {
  const { q, items, work, info } = facts;
  if (!items.length || !/^(please )?(write|send|draft|email|message)\b|write (it )?to/.test(q))
    return null;
  const names = items.map((item) => item.name);
  const ready = names.filter((name) => waitingFor(work, name));
  const thanks = /thank/.test(q);
  const first = messageFor(work, names[0] ?? "");
  const all = ready.length === names.length && !thanks;
  const only = items[0];
  if (!all && !thanks && items.length === 1 && only) {
    const next = writeButton(facts, only);
    if (next.action.kind === "message")
      return answer(
        `You already wrote to ${bold(only.name)}. Now: ${small(only.stage ?? "sent")}. I can write the next one, and you read it before it goes out.`,
        { steps: [`Read your history with ${only.name}`], buttons: [next, open(only)] },
      );
  }
  return answer(
    all
      ? `${names.length > 1 ? "Both are" : "It is"} already written: ${join(names.map(bold))}. Read ${names.length > 1 ? "them" : "it"} first. Nothing goes out without your yes.`
      : `I can write ${thanks ? "a thank you" : `the ${info.draftWord}`} to ${join(names.map(bold))} now. You read it before it goes out.`,
    {
      steps: [`Read ${join(names)}`, `Looked at your ${info.draftWord}s`],
      buttons: [
        all && first
          ? button(names.length > 1 ? "Read the first one" : `Read the ${info.draftWord}`, "mail", {
              kind: "message",
              id: first.id,
            })
          : button(
              thanks ? "Write the thank you" : `Write ${names.length > 1 ? "them" : "it"}`,
              "edit",
              {
                kind: "write",
                names,
                why: thanks ? "Thank you" : (items[0]?.why ?? ""),
              },
            ),
      ],
      list: { title: "Who gets it", rows: items.map(itemRow) },
    },
  );
}

function watch(facts: AskFacts): Answer | null {
  const item = facts.items[0];
  if (!item || facts.pipeline !== "map" || !/\bwatch\b|keep an eye/.test(facts.q)) return null;
  return answer(
    item.watching
      ? `You already watch ${bold(item.name)}. We read their pages every morning.`
      : `I can watch ${bold(item.name)} for you. We read their pages every morning and tell you what changed.`,
    {
      steps: [`Read ${item.name}`],
      buttons: item.watching
        ? [button("See what changed", "clock", { kind: "page", page: "changes" })]
        : [button(`Watch ${item.name}`, "eye", { kind: "watch", name: item.name })],
    },
  );
}

function explain(facts: AskFacts): Answer | null {
  const item = facts.items[0];
  if (!item) return null;
  const missing = missingChecks(facts, item);
  const lines = [
    `${bold(item.name)}. ${item.sub}.`,
    `${item.why}. ${fitText(item)}${missing.length ? `, but not yet clear: ${join(missing.map(small))}` : ""}.`,
    item.stage ? `Where it stands: ${small(item.stage)}.` : "",
  ];
  return answer(lines.filter(Boolean).join(" "), {
    steps: [`Read ${item.name}`],
    buttons: [open(item), writeButton(facts, item)],
    followUps: [`What could go wrong with ${item.name}?`, `Find more like ${item.name}`],
  });
}

export const ITEM_ANSWERS = [compare, saidYes, noAnswer, whyNot, similar, writeTo, watch];
/** Last word on an item, when nothing more exact fits the question. */
export const explainItem = explain;
