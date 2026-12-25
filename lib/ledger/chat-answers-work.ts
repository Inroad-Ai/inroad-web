import {
  answer,
  bold,
  button,
  count,
  dueBy,
  dueIn,
  fitOf,
  itemRow,
  messageFor,
  listLink,
  readList,
  waitingFor,
} from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";
import { openTasks, waitingMessages } from "./work";
import { REMINDER } from "./work-letters";
import { mainCallOver } from "./work-settled";

const taskPage = button("Open your tasks", "task", { kind: "page", page: "tasks" });
const TODAY_FIRST = ["Today", "Tomorrow"];

/** The question we show in the chat when it opens for the first time. */
export function shownQuestion(facts: AskFacts): Answer | null {
  const { q, data, pipeline, work } = facts;
  const same = data.answer.question.toLowerCase().replace(/\?$/, "");
  const asks = {
    find: /who should i write|which (companies|company) should|write to (this week|first)/,
    job: /what should i learn|learn before/,
    meet: /introduce me|who (can|could) introduce/,
    map: /easy to enter|easiest|which part is (still )?easy|room for (me|us|new)/,
  }[pipeline];
  if (q !== same && !asks.test(q)) return null;
  if (
    pipeline === "meet" &&
    facts.items[0] &&
    !facts.items.some((item) => item.name === "Mei Tanaka")
  )
    return null;
  const { cards, chart, html, steps, followUps, action } = data.answer;
  const names = cards.map((card) => card.name);
  const ready = names.flatMap((name) => waitingFor(work, name) ?? []);
  if (pipeline === "find" && ready.length < names.length) return null;
  const actions = {
    find: { kind: "message" as const, id: ready[0]?.id ?? "" },
    job: {
      kind: "tasks" as const,
      tasks: cards.map((card) => ({ title: card.name, about: card.why, due: "This week" })),
    },
    meet: { kind: "introduce" as const },
    map: { kind: "brief" as const, text: html.replace(/<\/?b>/g, "") },
  };
  return answer(html, {
    steps,
    chart,
    list: {
      title: { find: "Ready to read", job: "Do these two", meet: "Two ways", map: "New and small" }[
        pipeline
      ],
      rows: cards.flatMap((card, index) => {
        const row = { name: card.name, why: card.why };
        if (pipeline === "job") return { ...row, icon: index ? "grid" : "link" };
        if (work.items.some((item) => item.name === card.name))
          return { ...row, action: { kind: "item" as const, name: card.name } };
        const mei = waitingFor(work, "Mei Tanaka");
        return mei
          ? { ...row, face: "Mei Tanaka", action: { kind: "message" as const, id: mei.id } }
          : [];
      }),
    },
    buttons: [button(action, "", actions[pipeline])],
    followUps,
  });
}

function firstThing(facts: AskFacts): Answer | null {
  if (
    !/(do|send|start|meet).*(first|next)|what now|do today|happens if i wait|best next/.test(
      facts.q,
    )
  )
    return null;
  const { work, data, pipeline } = facts;
  const today = openTasks(work).filter((task) => task.now || task.due === "Today");
  const soon = openTasks(work);
  if (pipeline === "job" && /send/.test(facts.q)) return closesSoon({ ...facts, q: "closes" });
  if (pipeline === "meet" && /meet/.test(facts.q)) {
    const best = [...work.items]
      .filter((item) => ["Written", "New"].includes(item.stage ?? ""))
      .sort((a, b) => fitOf(b) - fitOf(a))
      .slice(0, 3);
    if (best[0])
      return answer(
        `Start with ${bold(best[0].name)}. ${best[0].why}, and you can help. People answer most when you bring something.`,
        {
          steps: [readList(facts), "Looked at who answered before"],
          list: { title: "Good first people", rows: best.map(itemRow) },
          buttons: [button(`Open ${best[0].name}`, "right", { kind: "item", name: best[0].name })],
          followUps: [`What should I say to ${best[0].name}?`],
        },
      );
  }
  const list = today.length ? today : soon;
  const first = soon.find((task) => task.title === facts.about) ?? list[0];
  if (!first)
    return answer("Nothing waits for you. All your tasks are done.", {
      steps: ["Read your tasks"],
      buttons: [button(data.verbs.more, "search", { kind: "panel", panel: "more" })],
    });
  const text = /wait/.test(facts.q)
    ? `If you wait, people forget why you wrote. Most answers we saw came within a week. Do it ${dueBy(first.due)}: ${bold(first.title)}.`
    : /why|best next/.test(facts.q)
      ? `Because it is due ${dueIn(first.due)}, and what comes after it waits for it. ${bold(first.title)}: ${first.about}.`
      : `Do this first: ${bold(first.title)}. ${first.about}.`;
  return answer(text, {
    steps: ["Read your tasks", "Looked at what is due"],
    list: {
      title: today.length ? "For today" : "Next",
      rows: list
        .slice(0, 4)
        .map((task) => ({ name: task.title, why: `${task.about}. ${task.due}` })),
    },
    buttons: [taskPage],
    followUps: ["What waits for me?"],
  });
}

function planTime(facts: AskFacts): Answer | null {
  if (!/\bplan\b/.test(facts.q)) return null;
  if (/weekly plan/.test(facts.q)) {
    const title = `Pick two ${facts.info.unit} to write to`;
    return answer(
      `I can put this on your list for every Monday: ${bold(title)}. You choose, we write.`,
      {
        steps: ["Read your tasks"],
        buttons: [
          button("Add it to my tasks", "plus", {
            kind: "tasks",
            tasks: [{ title, about: "Every Monday", due: "Monday" }],
          }),
        ],
      },
    );
  }
  const day = /day|today/.test(facts.q);
  const tasks = openTasks(facts.work).filter(
    (task) => !day || TODAY_FIRST.includes(task.due) || task.now,
  );
  const meeting =
    facts.fresh || mainCallOver(facts.pipeline, facts.work) ? undefined : facts.data.prep;
  return answer(
    tasks.length
      ? `You have ${bold(count(tasks.length, "thing"))} ${day ? "to do" : "this week"}. ${facts.fresh ? "Read what we wrote first, then do the rest." : "Do the short answers first, then read what we wrote."}${meeting ? ` Keep ${meeting.when.split(",")[0]} free for ${meeting.who}.` : ""}`
      : "Your list is empty. Nothing waits for you.",
    {
      steps: facts.fresh ? ["Read your tasks"] : ["Read your tasks", "Looked at your calendar"],
      ...(tasks.length
        ? {
            table: {
              title: day ? "Your day" : "Your week",
              head: ["When", "What"],
              rows: tasks.map((task) => [task.due, task.title]),
            },
          }
        : {}),
      buttons: [
        taskPage,
        ...(meeting
          ? [
              button(`Prepare for ${meeting.who}`, "cal", {
                kind: "page" as const,
                page: "prep" as const,
              }),
            ]
          : []),
      ],
    },
  );
}

function whatWaits(facts: AskFacts): Answer | null {
  const { q, work, info } = facts;
  if (!/\bwait|open task|my tasks|to read|not read|need(s)? my/.test(q)) return null;
  const messages = waitingMessages(work);
  const tasks = openTasks(work);
  return answer(
    messages.length || tasks.length
      ? `${bold(count(messages.length, info.draftWord))} ${messages.length === 1 ? "waits" : "wait"} for your yes, and ${bold(count(tasks.length, "task"))} ${tasks.length === 1 ? "is" : "are"} open.`
      : "Nothing waits for you right now.",
    {
      steps: [`Read your ${info.draftWord}s`, "Read your tasks"],
      list: {
        title: `Waiting ${info.draftWord}s`,
        rows: messages.slice(0, 5).map((message) => ({
          name: message.draft.to,
          why: message.about,
          action: { kind: "message", id: message.id },
        })),
      },
      buttons: [
        ...(messages[0]
          ? [button("Read the first one", "mail", { kind: "message" as const, id: messages[0].id })]
          : []),
        taskPage,
      ],
      followUps: ["Plan my day"],
    },
  );
}

function reminders(facts: AskFacts): Answer | null {
  if (!/remind|not answered|no answer/.test(facts.q)) return null;
  const column = facts.work.board[1];
  const again = /\belse\b/.test(facts.q)
    ? facts.work.items.filter(
        (item) =>
          facts.items.includes(item) ||
          facts.before.includes(item.name) ||
          (item.person && facts.before.includes(item.person)),
      )
    : [];
  const cards = [...(column?.cards ?? [])]
    .filter((card) => !again.some((item) => item.name === card.name))
    .sort((a, b) => parseInt(b.when) - parseInt(a.when));
  const first = cards[0];
  if (!first)
    return answer(
      /\belse\b/.test(facts.q)
        ? "Nobody else right now."
        : "Nobody. Everyone we wrote to has answered.",
      { steps: ["Read what we sent"] },
    );
  return answer(`${bold(first.name)} waits longest: ${first.when}. ${column?.sub ?? ""}.`, {
    steps: ["Read what we sent", "Counted the days"],
    list: {
      title: "No answer yet",
      rows: cards
        .slice(0, 5)
        .map((card) => ({ name: card.name, why: `${card.when}. ${card.sub}` })),
    },
    buttons: [
      button(`Write a reminder to ${first.name}`, "edit", {
        kind: "message",
        id: `${REMINDER}${first.id}`,
      }),
      button(`Open ${facts.data.pageNames.board.toLowerCase()}`, "cols", {
        kind: "page",
        page: "board",
      }),
    ],
  });
}

export function closesSoon(facts: AskFacts): Answer | null {
  if (!/clos|deadline|run out|ends/.test(facts.q)) return null;
  const jobs = facts.work.items
    .filter(
      (item) => item.daysLeft !== undefined && !["Offer", "Interview"].includes(item.stage ?? ""),
    )
    .filter((item) => item.stage !== "Sent" && item.stage !== "Answered")
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0))
    .slice(0, 4);
  const first = jobs[0];
  if (!first) {
    if (facts.pipeline === "map")
      return answer(`Your ${bold("brief")} is due on Thursday. Two parts are still to write.`, {
        steps: ["Read your brief"],
        buttons: [button("Open your brief", "file", { kind: "page", page: "brief" })],
      });
    const next = facts.work.board.at(-2)?.cards[0];
    return next
      ? answer(`Next is ${bold(next.name)}: ${next.sub}.`, {
          steps: [`Read your ${facts.data.pageNames.board.toLowerCase()}`],
          buttons: [
            button("Get ready for it", "cal", {
              kind: "page",
              page: "prep",
            }),
          ],
        })
      : null;
  }
  const waiting = waitingFor(facts.work, first.name);
  const soon = jobs.filter((item) => (item.daysLeft ?? 99) <= 7);
  const others = soon.length > 1 ? `${count(soon.length, "job")} close this week. ` : "";
  const second = soon.length > 1 ? `, then ${bold(soon[1]?.name ?? "")} on ${soon[1]?.closes}` : "";
  return answer(
    `${others}${bold(first.name)} closes first, on ${first.closes}${second}. ${waiting ? "The note is written. Read it and send it." : "Nothing is written yet."}`,
    {
      steps: [readList(facts), "Sorted them by closing day"],
      table: {
        title: "Closing next, not sent yet",
        head: ["Job", "Closes", "Fit"],
        rows: jobs.map((item) => [item.name, item.closes ?? "", item.fit]),
      },
      buttons: [
        waiting
          ? button("Read the note", "mail", { kind: "message", id: waiting.id })
          : button("Write the note", "edit", {
              kind: "write",
              names: [first.name],
              why: first.why,
            }),
        listLink(facts),
      ],
      followUps: [`What could go wrong with ${first.name}?`],
    },
  );
}

/** "Write 3 emails": picks the ones that fit best and that nobody has written to yet. */
export function writeSome(facts: AskFacts): Answer | null {
  const many = /^write (?:me )?(\d|two|three|four|five) (?:more )?(?:emails|notes|messages)\b/.exec(
    facts.q,
  )?.[1];
  if (!many || facts.pipeline === "map") return null;
  const asked = { two: 2, three: 3, four: 4, five: 5 }[many] ?? Number(many);
  const { items } = facts.work;
  const picked = items
    .filter((item) => !messageFor(facts.work, item.name) && ["", "New"].includes(item.stage ?? ""))
    .sort((a, b) => fitOf(b) - fitOf(a))
    .slice(0, asked);
  const word = facts.info.draftWord;
  const one = /^[aeiou]/.test(word) ? `an ${word}` : `a ${word}`;
  if (!picked.length)
    return answer(
      `Everybody new on your list already has ${one}. Find more ${facts.info.unit} first.`,
      { steps: [readList(facts)], buttons: [listLink(facts)] },
    );
  return answer(
    `I picked ${count(picked.length, facts.info.unitOne, facts.info.unit)} that fit best and have no ${word} yet. Press the button and I write the first version of each. You read them before they go out.`,
    {
      steps: [readList(facts), "Sorted them by fit"],
      list: { title: `Gets ${one}`, rows: picked.map(itemRow) },
      buttons: [
        button(`Write ${picked.length === 1 ? "it" : `these ${picked.length}`}`, "edit", {
          kind: "write",
          names: picked.map((item) => item.name),
          why: "Fits best",
        }),
        listLink(facts),
      ],
    },
  );
}

export const WORK_ANSWERS = [planTime, firstThing, reminders, closesSoon, whatWaits];
