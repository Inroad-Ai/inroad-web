import { allPages } from "./actions-list";
import type { RunAction } from "./actions-run";
import { DATA, INFO } from "./data";
import { rank } from "./search-rank";
import { readTask } from "./task-days";
import { PIPELINE_KEYS } from "./types";
import type { Item, PageKey, PipelineKey } from "./types";
import { waitingMessages } from "./work";
import type { Work } from "./work";
import { firstDraft } from "./work-letters";

export interface SpokenCommand {
  /** What InRoad says back. */
  say: string;
  /** Done at once, in this order. */
  run: RunAction[];
  /** A question that is left over for the chat. */
  ask?: string;
  card?: { name: string; why: string; action: RunAction };
  button?: { label: string; icon: string; action: RunAction };
  /** True when the page changes, so the voice screen closes. */
  leaves?: boolean;
}

const clean = (text: string) =>
  text
    .toLowerCase()
    .replace(/[.,?;:"“”]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:(?:ok|okay|hey|hi|please|inroad|can you|could you|will you|i want to) )+/, "")
    .replace(/ (?:please|now)$/, "");
const noThe = (text: string) => text.replace(/^(?:me |to )?(?:my |your |the |our |a )?/, "").trim();

const OTHER_NAMES: [RegExp, PageKey][] = [
  [/^(setting|settings|account)$/, "set"],
  [/^(chat|ask)$/, "ask"],
  [/^(replies|reply|answer|answers)$/, "reply"],
  [/^(rules)$/, "rules"],
  [/^(report)$/, "reports"],
  [/^(start|start page|dashboard)$/, "home"],
  [/^(list|full list)$/, "list"],
  [/^(board)$/, "board"],
  [/^(news|alerts)$/, "notes"],
];

function pageNamed(pipeline: PipelineKey, words: string): { name: string; page: PageKey } | null {
  const asked = noThe(words).replace(/ (?:page|screen|list)$/, "");
  const all = allPages(pipeline).flatMap(({ name, action }) =>
    action.kind === "page" ? [{ name, page: action.page }] : [],
  );
  const exact = all.find(({ name }) => noThe(name.toLowerCase().replace(/^your /, "")) === asked);
  if (exact) return exact;
  const page = OTHER_NAMES.find(([pattern]) => pattern.test(asked))?.[1];
  if (!page) return null;
  return (
    all.find((entry) => entry.page === page) ??
    (page === "reply" ? { name: "The answer", page } : null)
  );
}

const pipelineNamed = (words: string) =>
  PIPELINE_KEYS.find((key) => clean(words).includes(INFO[key].name.toLowerCase())) ??
  PIPELINE_KEYS.find((key) =>
    new RegExp(
      `\\b${key === "map" ? "market" : key === "find" ? "customers" : key === "meet" ? "people" : "job"}\\b`,
    ).test(words),
  );

function itemNamed(items: Item[], words: string): Item | undefined {
  const asked = noThe(words);
  return (
    items.find((item) => item.name.toLowerCase() === asked) ??
    (asked.length > 2
      ? items.find((item) => rank(asked, item.name, item.person ?? "") > 0)
      : undefined)
  );
}

function joined(names: string[]): string {
  return names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

function leaveOut(work: Work, words: string): SpokenCommand | null {
  const match = /^(?:leave out|remove|take out|take off|no more) (.+?)(?: and (.+))?$/.exec(words);
  if (!match) return null;
  const what = noThe(match[1] ?? "").replace(/ off (?:my|the) list$/, "");
  const names = work.items
    .filter((item) => rank(what, item.name, item.sub) > 0)
    .map((item) => item.name);
  const rest = match[2]?.replace(/^(?:show|tell) me /, "");
  if (!names.length)
    return {
      say: `Nothing on your list is called ${what}. I changed nothing.`,
      run: [],
      ask: rest,
    };
  return {
    say: `Done. I took ${joined(names)} off your list.`,
    run: [{ kind: "leaveOut", names }],
    ask: rest,
  };
}

function newTask(sentence: string): SpokenCommand {
  const { title, due } = readTask(sentence);
  return {
    say: `Saved. “${title}” is on your tasks${due ? ` for ${/^\d/.test(due) ? due : due.toLowerCase().replace(/^(mon|tues|wednes|thurs|fri|satur|sun)/, (day) => day.charAt(0).toUpperCase() + day.slice(1))}` : ""}.`,
    run: [{ kind: "tasks", tasks: [{ title, about: "You said this", due: due ?? "This week" }] }],
  };
}

/** "I promised to send my notes" after "my call with Hana" becomes a task about Hana. */
function promise(pipeline: PipelineKey, work: Work, original: string): SpokenCommand | null {
  const said = /\bi promised (?:to )?(.+)$/i.exec(original)?.[1];
  if (!said) return null;
  const who = /\b(?:call|talk|meeting|chat) with (?:dr )?([\p{Lu}][\p{L}]+)/u.exec(original)?.[1];
  const person = who ? work.items.find((item) => item.name.includes(who)) : undefined;
  const task = `${said.replace(/[.\s]+$/, "")}${who && !said.includes(who) ? ` to ${who}` : ""}`;
  const made = newTask(/today|tomorrow|day\b|week/i.test(task) ? task : `${task} tomorrow`);
  if (!person) return made;
  const letter = `notes-${person.id}`;
  const written = firstDraft(pipeline, letter, person.name);
  return {
    ...made,
    say: written ? `${made.say} I also wrote a short message to go with it.` : made.say,
    card: {
      name: person.name,
      why: written?.subject ?? person.why,
      action: { kind: "item", name: person.name },
    },
    button: written
      ? { label: "Read the message", icon: "mail", action: { kind: "message", id: letter } }
      : {
          label: `Open ${person.name}`,
          icon: "right",
          action: { kind: "item", name: person.name },
        },
  };
}

/** Turns spoken or typed words into something to do. What it does not know becomes a question. */
export function readCommand(pipeline: PipelineKey, work: Work, original: string): SpokenCommand {
  const words = clean(original);
  const go = (name: string, action: RunAction): SpokenCommand => ({
    say: `Opening ${name}.`,
    run: [action],
    leaves: true,
  });

  if (/^(close|stop|cancel|never mind|nothing|bye|that is all|thats all)$/.test(words))
    return { say: "Okay.", run: [{ kind: "close" }], leaves: true };
  if (/^(undo|undo that|take that back)$/.test(words))
    return { say: "Okay, I took that back.", run: [{ kind: "undo" }] };
  if (/^(go )?back$/.test(words)) return go("the page before", { kind: "back" });
  if (/^(show me around|(start|show) (me )?the tour|tour)$/.test(words))
    return go("the tour", { kind: "tour" });
  if (/^(open |show )?(quick actions|what can i do)$/.test(words))
    return go("quick actions", { kind: "overlay", name: "actions" });
  if (/^(open |start |make )?(a )?new chat$/.test(words))
    return go("a new chat", { kind: "newChat" });
  if (/^mark (all|everything|them all|all of them) (as )?read$/.test(words))
    return { say: "Done. Everything is marked as read.", run: [{ kind: "readAll" }] };

  const promised = promise(pipeline, work, original);
  if (promised) return promised;
  const task =
    /^(?:remind me to|add (?:a )?task(?: to)?|new task|put on my list(?: to)?|i (?:have|need) to remember to) (.+)$/.exec(
      words,
    )?.[1];
  if (task) return newTask(original.slice(original.toLowerCase().lastIndexOf(task.slice(0, 6))));

  if (pipeline === "meet" && /\b(?:I am|I'm|My name is|my name is) \p{Lu}/u.test(original))
    return {
      say: "Saved. I made three versions of it: one line, two lines and half a minute.",
      run: [{ kind: "intro", said: original }],
      button: {
        label: "Read all three",
        icon: "user",
        action: { kind: "page", page: "intro" },
      },
    };

  const out = leaveOut(work, words);
  if (out) return out;

  const other = /^(?:switch|change|go) (?:to )?(.+)$/.exec(words)?.[1];
  const target = other && /^(switch|change)/.test(words) ? pipelineNamed(other) : undefined;
  if (target && target !== pipeline)
    return go(INFO[target].name, { kind: "switch", pipeline: target });

  const looked = /^(?:search|look|find)(?: for)? (.+?)(?: (?:in|on) (?:my|the) list)?$/.exec(
    words,
  )?.[1];
  if (looked && !/^more\b/.test(looked)) {
    const item = itemNamed(work.items, looked);
    if (item)
      return {
        say: `Here is ${item.name}.`,
        run: [{ kind: "item", name: item.name }],
        leaves: true,
      };
    return go(`your ${INFO[pipeline].unit} with “${noThe(looked)}”`, {
      kind: "find",
      word: noThe(looked),
    });
  }
  if (/^find (me )?more\b/.test(words))
    return go(DATA[pipeline].verbs.more.toLowerCase(), { kind: "panel", panel: "more" });

  const letter =
    /^(?:read|open|show)(?: me)? (?:the |my )?(?:email|note|message|draft) (?:to|for) (.+)$/.exec(
      words,
    )?.[1];
  if (letter) {
    const found = waitingMessages(work).find(
      ({ about, draft }) => rank(letter, about, draft.to) > 0,
    );
    if (found)
      return go(`the ${INFO[pipeline].draftWord} to ${found.draft.to}`, {
        kind: "message",
        id: found.id,
      });
  }

  const opened =
    /^(?:open|go to|take me to|show(?: me)?|bring me to) (.+)$/.exec(words)?.[1] ?? words;
  const page = pageNamed(pipeline, opened);
  if (page) return go(page.name, { kind: "page", page: page.page });
  if (opened !== words) {
    const key = PIPELINE_KEYS.find((entry) => INFO[entry].name.toLowerCase() === noThe(opened));
    if (key && key !== pipeline) return go(INFO[key].name, { kind: "switch", pipeline: key });
    const item = opened.split(" ").length < 4 ? itemNamed(work.items, opened) : undefined;
    if (item)
      return {
        say: `Here is ${item.name}.`,
        run: [{ kind: "item", name: item.name }],
        leaves: true,
      };
  }
  return { say: "", run: [], ask: original.trim() };
}
