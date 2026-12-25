import { nextStep } from "./chat-answers-items";
import {
  answer,
  bold,
  button,
  count,
  dueBy,
  dueIn,
  itemRow,
  join,
  quoted,
  small,
  skillsOf,
} from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer, ChatButton } from "./chat-types";
import { COMPARE_STORIES } from "./list-compare-stories";
import { MARKET } from "./own-market";
import { settingsStores } from "./settings-store";
import { shownEntry } from "./shown-time";
import { openTasks } from "./work";

/** One thing on a page, with an answer to each of the three questions every Ask button has. */
interface Thing {
  names: string[];
  /** Explain this in simple words. */
  simple: string;
  /** What should I do about it? */
  next: string;
  /** Show me where it comes from. */
  from: string;
  button: ChatButton;
}

const page = (label: string, icon: string, name: Parameters<typeof pageAction>[0]) =>
  button(label, icon, pageAction(name));
const pageAction = (
  name: "reports" | "history" | "words" | "tasks" | "rules" | "write" | "mmap" | "changes",
) => ({ kind: "page" as const, page: name });

function reportThings({ data, pipeline }: AskFacts): Thing[] {
  const { trend, reasons, speed, leftOut } = data.report;
  const map = pipeline === "map";
  const [old, now] = [trend.points.at(-2), trend.points.at(-1)];
  const [best, last] = [reasons.bars[0], reasons.bars.at(-1)];
  const [first, second] = [trend.firstName.toLowerCase(), trend.secondName.toLowerCase()];
  const slow = [...speed.bars].sort((a, b) => b.value - a.value);
  const [slowest, fastest] = [slow[0], slow.at(-1)];
  const all = leftOut.bars.reduce((sum, bar) => sum + bar.count, 0);
  const top = leftOut.bars[0];
  if (!old || !now || !best || !last || !slowest || !fastest || !top) return [];
  const sent = `We count your own ${trend.unit.toLowerCase()} and the answers to them. Nothing here is a guess.`;
  const openMap = page("Open the market map", "map", "mmap");
  return [
    {
      names: [trend.title],
      simple: map
        ? `Each step is three months. In the last one ${bold(`${now.first} new companies`)} started, and ${now.second} of them are in ${second}. The one before had ${old.first} and ${old.second}.`
        : `Each step is one week. In the week of ${now.label} you sent ${bold(String(now.first))} and ${now.second} people answered. The week before it was ${old.first} and ${old.second}.`,
      next: map
        ? `Look closer at ${bold(second)} first. It grew in every step.`
        : `Keep going like last week, and start with what works: ${quoted(best.name)}.`,
      from: map ? "We count new names in the company registers." : sent,
      button: map ? openMap : page("Read what is ready", "mail", "write"),
    },
    {
      names: [reasons.title],
      simple: map
        ? `It shows how companies ask for money. ${bold(best.name)}: ${best.label} companies. ${last.name}: ${last.label}.`
        : `It shows how often people answered. ${bold(best.name)}: ${best.label} answered. ${last.name}: ${last.label}.`,
      next: map
        ? `Write in your brief that most companies charge ${bold(small(best.name))}. It is the clearest change on your map.`
        : `Do more of ${quoted(best.name)}, and less of ${quoted(last.name)}.`,
      from: map ? "We read the price page of each company." : sent,
      button: map
        ? button("Add this to my brief", "plus", {
            kind: "brief",
            text: `${best.label} companies charge ${small(best.name)}.`,
          })
        : page("Change how we choose", "filter", "rules"),
    },
    {
      names: [speed.title],
      simple: map
        ? `It shows how old each fact is. ${bold(fastest.name)} are the newest, ${count(fastest.value, "day")} old. ${slowest.name} is the oldest, ${count(slowest.value, "day")} old.`
        : `${bold(fastest.name)} answered fastest, in ${count(fastest.value, "day")}. ${slowest.name} was slowest, in ${count(slowest.value, "day")}.`,
      next: map
        ? `Check ${bold(small(slowest.name))} again before you use it. It is ${slowest.value} days old.`
        : `Give people about ${bold(count(slowest.value, "day"))} before you remind them. Nobody who answered took longer.`,
      from: map ? "We keep the day we read each page." : sent,
      button: map
        ? page("See what changed", "clock", "changes")
        : page("Open reports", "bars", "reports"),
    },
    {
      names: [leftOut.title],
      simple: map
        ? `It shows where we read your ${all} facts. Most, ${bold(String(top.count))}, come from ${small(top.name)}.`
        : `We looked at ${all} more and left them out. The most common reason, ${bold(String(top.count))} times: ${small(top.name)}.`,
      next: map
        ? `Ask one or two more people. Only ${bold(String(leftOut.bars.at(-1)?.count ?? 0))} of your facts come from somebody you asked.`
        : `Nothing, if ${bold(small(top.name))} is a good reason for you. If it is not, change how we choose and we look again.`,
      from: map
        ? "Each fact keeps the link to the page it comes from."
        : "We keep a reason for each one we leave out.",
      button: map
        ? page("Ask somebody", "chat", "write")
        : page("Change how we choose", "filter", "rules"),
    },
  ];
}

const shownAny = (skills: { shown: boolean }[]) => skills.some((skill) => skill.shown);

function pageThings({ data, pipeline, work, fresh }: AskFacts): Thing[] {
  const skills = skillsOf({ work, fresh });
  const { city } = settingsStores.of("find").get();
  const links = skills.find((skill) => skill.name === "Portfolio link" && !skill.shown)?.jobs ?? 0;
  const noResume = !shownAny(skills);
  const story = COMPARE_STORIES[pipeline];
  const winner = data.items[story.items[story.winner] ?? 0]?.name ?? "";
  const shown = skills.filter((skill) => skill.shown);
  const open = skills.filter((skill) => !skill.shown);
  return [
    ...work.history.map((entry) => ({
      names: [entry.title],
      simple: `${bold(entry.title)}. ${entry.detail}. ${entry.by === "You" ? "You" : `The ${small(entry.by)}`} did this, ${shownEntry(entry, city).time}.`,
      next:
        / answered$/.test(entry.title) && !entry.time.includes(" ")
          ? "Read what they wrote. An answer from us is ready, and you can change it."
          : "Nothing. It is done. Open your history to see what came before and after it.",
      from: `It comes from your history. Everything that happens here is written down with its time.`,
      button:
        / answered$/.test(entry.title) && !entry.time.includes(" ")
          ? button("Read the answer", "edit", { kind: "page" as const, page: "reply" as const })
          : page("Open history", "clock", "history"),
    })),
    {
      names: ["How we write"],
      simple: `These switches are the rules for every ${data.draft ? "text" : "message"} we write for you. The example next to them shows what a rule does.`,
      next: "Change one switch and read the example out loud. Keep it when it sounds like you.",
      from: "They come from what you chose in the setup, and from the words you change in our texts.",
      button: page("Open how we write", "edit", "words"),
    },
    {
      names: [story.title],
      simple: `We asked ${count(story.rows.length, "simple question")} about ${count(story.items.length, "name")}. ${bold(winner)} has the best answers. ${story.why}`,
      next: `Start with ${bold(winner)}. ${story.why}`,
      from: "Each answer comes from their own pages, or from what they wrote to you.",
      button: button(`Open ${winner}`, "right", { kind: "item", name: winner }),
    },
    ...(pipeline === "job"
      ? [
          {
            names: ["Your resume", "What jobs ask for"],
            simple: `Your jobs ask for ${count(skills.length, "thing")} again and again. Your resume shows ${bold(String(shown.length))} of them. Missing: ${join(open.map((skill) => small(skill.name)))}.`,
            next: noResume
              ? `Write down ${bold("one project")} first. Then we can tell you what your resume still misses.`
              : links
                ? `Do the ${bold("portfolio link")} first. ${count(links, "job asks", "jobs ask")} for it and it takes one evening.`
                : "Nothing big is missing. Look at the top skill and say where you did it.",
            from: `We read ${count(work.items.length, "job post")} and compared them with your resume.`,
            button: button("Write the page with me", "edit", {
              kind: "ask" as const,
              question: "Help me write the page",
            }),
          },
        ]
      : []),
    ...(pipeline === "map"
      ? MARKET.map((part) => ({
          names: [part.name],
          simple: `${bold(part.name)} has ${part.companies} new companies this year, ${part.growth ? `${part.growth} more since September. ${part.line}` : "none since June"}.`,
          next:
            part.growth > 3
              ? `Look closer at ${bold(small(part.name))}. It grows, so ask one small company there how it started: ${part.names.slice(1, 3).join(" or ")}.`
              : `Leave ${bold(small(part.name))} for later. It grows slowly, and other parts tell you more.`,
          from: "We count new names in the company registers and read the page of each company.",
          button: page("Open the market map", "map", "mmap"),
        }))
      : []),
  ];
}

function aboutTask(facts: AskFacts, kind: "simple" | "next" | "from"): Answer | null {
  const task = openTasks(facts.work).find((entry) => entry.title === facts.about);
  if (!task) return null;
  const text = {
    simple: `${bold(task.title)} is on your list for ${dueIn(task.due)}. ${task.about}.`,
    next: `Do it ${dueBy(task.due)}: ${bold(task.title)}.${/^(read|answer|decide|pick|say|tell)/i.test(task.title) ? " It takes a few minutes." : " Or give it to us and we get it ready for you."}`,
    from:
      task.id.startsWith("own-") || task.about === "You said this"
        ? "You put this on the list yourself."
        : `We put this on your list. The reason: ${bold(task.about)}.`,
  }[kind];
  return answer(text, {
    steps: ["Read your tasks"],
    buttons: [
      task.action.kind === "page"
        ? button(task.label, "right", { kind: "page", page: task.action.page })
        : page("Open your tasks", "task", "tasks"),
    ],
  });
}

/** "Show me what you prepared for: ..." from a task that InRoad got ready. */
function prepared(facts: AskFacts): Answer | null {
  const title = /^show me what you prepared for: (.+)$/i.exec(facts.question.trim())?.[1];
  if (!title) return null;
  const { items, messages } = facts;
  const steps = ["Read your task", "Looked in your list and your messages"];
  const [message] = messages;
  if (items.length)
    return answer(
      `For ${bold(title)} I read everything about ${join(items.map((item) => item.name))}. It is here in one place.`,
      {
        steps,
        list: { title: "What we know", rows: items.slice(0, 4).map(itemRow) },
        buttons: [nextStep(facts, items[0]).button],
      },
    );
  if (message)
    return answer(
      `For ${bold(title)} I found the ${facts.info.draftWord} to ${bold(message.draft.to)}: ${quoted(message.draft.subject)}.`,
      {
        steps,
        buttons: [
          button(`Read the ${facts.info.draftWord}`, "mail", { kind: "message", id: message.id }),
        ],
      },
    );
  return answer(
    `For ${bold(title)} there is nothing I can prepare. It names nobody from your list or your messages. Put a name from your list in the task, and I show everything we know about them.`,
    { steps, buttons: [page("Open your tasks", "task", "tasks")] },
  );
}

/** The three questions under every Ask button, answered for the thing the button stands next to. */
export function aboutThing(facts: AskFacts): Answer | null {
  const ready = prepared(facts);
  if (ready) return ready;
  const { q, about, items } = facts;
  if (!about) return null;
  const kind = /^explain this in simple/.test(q)
    ? "simple"
    : /^what should i do about (it|this)/.test(q)
      ? "next"
      : /^show me where it comes from|^where does (it|this) come from/.test(q)
        ? "from"
        : null;
  if (!kind) return null;
  const thing = [...reportThings(facts), ...pageThings(facts)].find((entry) =>
    entry.names.includes(about),
  );
  const source = button("Show the sources", "link", { kind: "panel", panel: "src" });
  if (thing)
    return answer(thing[kind], {
      steps: [`Read “${about}”`],
      buttons: [kind === "from" ? source : thing.button],
    });
  const task = aboutTask(facts, kind);
  if (task) return task;
  const item = items[0];
  if (!item) return null;
  if (kind === "from")
    return answer(
      `What we say about ${bold(item.name)} comes from their own pages and from your messages with them. Open the sources to see the words.`,
      { steps: [`Read ${item.name}`], buttons: [source] },
    );
  if (kind === "simple") return null;
  const next = nextStep(facts, item);
  return answer(next.text, { steps: [`Read ${item.name}`], buttons: [next.button] });
}
