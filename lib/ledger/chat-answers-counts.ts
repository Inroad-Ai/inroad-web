import {
  answer,
  bold,
  button,
  count,
  fitOf,
  itemRow,
  join,
  listLink,
  readList,
  small,
} from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";
import { freshNotifications, waitingMessages } from "./work";

function whoAnswered(facts: AskFacts): Answer | null {
  const { q, data, work, pipeline } = facts;
  if (!/answer|repl|chances|by week/.test(q) || /my answer|another way/.test(q)) return null;
  const { report, pageNames } = data;
  if (/why|reason|makes|chart|chances|which start|week/.test(q)) {
    const weekly = /week|chart/.test(q) && !/reason|chances/.test(q);
    const { trend, reasons } = report;
    return answer(
      `${bold(report.title)}. ${pipeline === "map" ? "" : `${reasons.bars[0]?.name ?? ""} works best: ${reasons.bars[0]?.label ?? ""} got an answer.`}`.trim(),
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
        followUps: ["Who should I remind?", "What should I change?"],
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
      followUps: ["What makes people answer?", "Who should I remind?"],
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

function howMany(facts: AskFacts): Answer | null {
  const { q, work, info, data } = facts;
  if (!/how many|count|numbers|how (is it|are we|am i) (going|doing)|summary|how far/.test(q))
    return null;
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
      followUps: ["Where do I lose most?", "Who answered?"],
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
    `Most stop at ${bold(sent?.name ?? "Sent")}: ${count(sent?.cards.length ?? 0, "is", "are")} still quiet. ${report.reasons.bars[0]?.name ?? ""} gets the most answers, so start with that.`,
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
    `${bold(first.name)} is first. ${first.why}. ${first.fit}. We put the ones that meet most of your rules on top.`,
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
