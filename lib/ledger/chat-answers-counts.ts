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
  quoted,
  readList,
  small,
} from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";
import { freshNotifications, openTasks, waitingMessages } from "./work";

function whoAnswered(facts: AskFacts): Answer | null {
  const { q, data, work, pipeline } = facts;
  if (!/answer|repl|chances|by week|works best/.test(q) || /my answer|another way/.test(q))
    return null;
  const { report, pageNames } = data;
  if (!/^who/.test(q) && /why|reason|makes|chart|chances|which start|week/.test(q)) {
    const weekly = /week|chart/.test(q) && !/reason|chances/.test(q);
    const { trend, reasons } = report;
    return answer(
      `${bold(report.title)}. ${pipeline === "map" ? "We count every three months, not each week." : `${quoted(reasons.bars[0]?.name ?? "")} works best: ${reasons.bars[0]?.label ?? ""} got an answer.`}`.trim(),
      {
        steps: ["Read what we sent", "Counted the answers"],
        chart: weekly
          ? {
              title: `${trend.secondName} each week`,
              bars: trend.points.map((point) => ({
                name: point.label,
                value: point.second,
                total: Math.max(point.first, 1),
              })),
            }
          : {
              title: reasons.title,
              bars: reasons.bars.map((bar) => {
                const [value = 0, total = 1] = bar.label.split(" of ").map(Number);
                return { name: bar.name, value, total };
              }),
            },
        buttons: [button("Open reports", "bars", { kind: "page", page: "reports" })],
        followUps: pipeline === "map" ? [] : ["What should I change?"],
      },
    );
  }
  const answered = work.board
    .slice(2)
    .flatMap((column) =>
      column.cards.map((card) => ({ name: card.name, why: `${column.name}. ${card.sub}` })),
    );
  return answer(
    answered.length
      ? `${bold(String(answered.length))} answered so far: ${join(answered.slice(0, 5).map((row) => row.name))}.`
      : "Nobody answered yet. Most answers come within a week.",
    {
      steps: [`Read your ${pageNames.board.toLowerCase()}`],
      list: { title: "They answered", rows: answered.slice(0, 5) },
      buttons: [
        button(`Open ${pageNames.board.toLowerCase()}`, "cols", { kind: "page", page: "board" }),
      ],
      followUps: pipeline === "map" ? [] : ["What makes people answer?"],
    },
  );
}

function whatChanged(facts: AskFacts): Answer | null {
  if (!/what.*(changed|new\b|happened)|since (friday|yesterday)|news|notification/.test(facts.q))
    return null;
  const fresh = freshNotifications(facts.work);
  const rows = (fresh.length ? fresh : facts.work.notifications).slice(0, 4);
  return answer(
    `${bold(count(rows.length, "thing"))} since you last looked.${rows[0] ? ` The first one: ${bold(rows[0].title)}.` : ""}`,
    {
      steps: ["Read your notifications", "Read your history"],
      list: {
        title: "New for you",
        rows: rows.map((note) => ({ name: note.title, why: note.text })),
      },
      buttons: [button("Open history", "clock", { kind: "page", page: "history" })],
      followUps: ["What should I do first?"],
    },
  );
}

/** Counts the thing the question asks for, not everything. */
function howManyOf(facts: AskFacts): Answer | null {
  const { q, work, data, info } = facts;
  const cards = (from: number) =>
    work.board
      .slice(from)
      .flatMap((column) =>
        column.cards.map((card) => ({ name: card.name, why: `${column.name}. ${card.sub}` })),
      );
  const board = button(`Open ${data.pageNames.board.toLowerCase()}`, "cols", {
    kind: "page",
    page: "board",
  });
  const steps = [`Read your ${data.pageNames.board.toLowerCase()}`];
  if (/repl|answer/.test(q)) {
    const rows = cards(2);
    const quiet = work.board[1]?.cards.length ?? 0;
    const names = rows.slice(0, 5).map((row) => row.name);
    return answer(
      `${bold(count(rows.length, "reply", "replies"))}${rows.length ? `: ${join(names)}` : ""}. ${quiet} more ${quiet === 1 ? "has" : "have"} not answered yet.`,
      {
        steps,
        list: { title: "They answered", rows },
        buttons: [board],
        followUps: facts.pipeline === "map" ? [] : ["What makes people answer?"],
      },
    );
  }
  if (/call|meeting|interview/.test(q)) {
    const column = work.board[3];
    const rows = (column?.cards ?? []).map((card) => ({ name: card.name, why: card.sub }));
    if (facts.pipeline === "map") return null;
    return answer(
      rows.length
        ? `${bold(String(rows.length))}: ${join(rows.map((row) => `${row.name}, ${small(row.why)}`))}.`
        : "None is booked right now.",
      { steps, list: { title: column?.name ?? "", rows }, buttons: [board] },
    );
  }
  if (/task|to do/.test(q)) {
    const tasks = openTasks(work);
    return answer(
      `${bold(count(tasks.length, "task"))} ${tasks.length === 1 ? "is" : "are"} open.`,
      {
        steps: ["Read your tasks"],
        list: {
          title: "Open tasks",
          rows: tasks.slice(0, 6).map((task) => ({ name: task.title, why: task.due })),
        },
        buttons: [button("Open your tasks", "task", { kind: "page", page: "tasks" })],
      },
    );
  }
  if (/sent|email|note|message|wr(ote|itten)|question/.test(q)) {
    const out = cards(1).length;
    const waiting = waitingMessages(work);
    return answer(
      `${bold(String(out))} went out, and ${bold(String(waiting.length))} ${waiting.length === 1 ? "waits" : "wait"} for your yes.`,
      {
        steps: [`Counted your ${info.draftWord}s`],
        list: {
          title: "Waiting for your yes",
          rows: waiting.slice(0, 5).map((message) => ({
            name: message.draft.to,
            why: message.about,
            action: { kind: "message" as const, id: message.id },
          })),
        },
        buttons: [board],
      },
    );
  }
  return null;
}

function howMany(facts: AskFacts): Answer | null {
  const { q, work, info, data } = facts;
  if (
    !/how many|how much|count|numbers|how (is it|are we|am i) (going|doing)|summary|how far/.test(q)
  )
    return null;
  const exact = howManyOf(facts);
  if (exact) return exact;
  const sent = work.board.slice(1).reduce((sum, column) => sum + column.cards.length, 0);
  return answer(
    `You have ${bold(count(work.items.length, info.unitOne, info.unit))} on your list. ${bold(count(waitingMessages(work).length, info.draftWord))} waiting for your yes, ${sent} already out.`,
    {
      steps: [readList(facts), `Counted your ${data.pageNames.board.toLowerCase()}`],
      chart: {
        title: data.pageNames.board,
        bars: work.board.map((column) => ({
          name: column.name,
          value: column.cards.length,
          total: Math.max(...work.board.map((entry) => entry.cards.length), 1),
        })),
      },
      buttons: [listLink(facts)],
      followUps: ["Where do I lose most?"],
    },
  );
}

function loseMost(facts: AskFacts): Answer | null {
  if (!/lose|stuck|slow|left out|missing in|say no|said no/.test(facts.q)) return null;
  const { report } = facts.data;
  const sent = facts.work.board[1];
  if (facts.pipeline === "map" && /left out|missing in/.test(facts.q))
    return answer(
      `Every company here comes from a page we could read: ${report.leftOut.bars.map((bar) => `${bar.count} ${small(bar.name)}`).join(", ")}. Companies without a page of their own are missing.`,
      {
        steps: ["Read where your facts come from"],
        buttons: [button("Add one you know", "plus", { kind: "panel", panel: "more" })],
      },
    );
  if (/left out|missing in|say no|said no/.test(facts.q))
    return answer(
      `${/no$|no\b/.test(facts.q) ? "I have no record of a company that wrote no. " : ""}The most common reason to leave something out is ${bold(small(report.leftOut.bars[0]?.name ?? ""))}. You can change what we look for.`,
      {
        steps: ["Read what we left out", readList(facts)],
        chart: {
          title: report.leftOut.title,
          bars: report.leftOut.bars.map((bar) => ({
            name: bar.name,
            value: bar.count,
            total: report.leftOut.bars[0]?.count ?? 1,
          })),
        },
        buttons: [button("Change how we choose", "filter", { kind: "page", page: "rules" })],
      },
    );
  return answer(
    `Most stop at ${bold(sent?.name ?? "Sent")}: ${count(sent?.cards.length ?? 0, "is", "are")} still quiet.${facts.pipeline === "map" ? "" : ` ${quoted(report.reasons.bars[0]?.name ?? "")} gets the most answers, so start with that.`}`,
    {
      steps: [`Read your ${facts.data.pageNames.board.toLowerCase()}`, "Counted each step"],
      chart: {
        title: "Where they are now",
        bars: facts.work.board.map((column) => ({
          name: column.name,
          value: column.cards.length,
          total: Math.max(...facts.work.board.map((entry) => entry.cards.length), 1),
        })),
      },
      buttons: [
        button(`Open ${facts.data.pageNames.board.toLowerCase()}`, "cols", {
          kind: "page",
          page: "board",
        }),
      ],
      followUps: ["Who should I remind?"],
    },
  );
}

function bestOnes(facts: AskFacts): Answer | null {
  if (!/best|top \w+|strongest|first one first|move up/.test(facts.q)) return null;
  const rows = [...facts.work.items].sort((a, b) => fitOf(b) - fitOf(a)).slice(0, 5);
  const first = rows[0];
  if (!first) return null;
  return answer(
    /only|best five|top/.test(facts.q)
      ? `Your best five: ${join(rows.map((item) => bold(item.name)))}. They meet most of your rules.`
      : `${bold(first.name)} is first. ${first.why}. ${fitText(first)}. We put the ones that meet most of your rules on top.`,
    {
      steps: [readList(facts), "Checked them against your rules"],
      list: { title: "The best five", rows: rows.map(itemRow) },
      buttons: [
        listLink(facts),
        button("See how we choose", "filter", { kind: "page", page: "rules" }),
      ],
    },
  );
}

export const COUNT_ANSWERS = [bestOnes, loseMost, whatChanged, howMany, whoAnswered];
