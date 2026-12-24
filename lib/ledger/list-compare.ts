import { nobodyFound } from "./draft-plain";
import { COMPARE_STORIES } from "./list-compare-stories";
import type { Comparison, CompareRow } from "./list-compare-stories";
import { checkAnswers, industryOf, jobPlace, payOf, placeOf, teamSize } from "./list-facts";
import type { Item, PipelineKey } from "./types";

const FIT_ORDER = ["Strong", "Good", "Partial", "Fits all", "You can help", "Same problem"];
const FAR = 99;
const LEAST = 2;
const MOST = 4;

/** The places of the highest number. Empty when all are equal, because nobody wins then. */
export function bestOf(scores: number[]): number[] {
  const top = Math.max(...scores);
  if (scores.every((score) => score === top)) return [];
  return scores.flatMap((score, place) => (score === top ? place : []));
}

type Line = [question: string, answer: (item: Item) => string, score: (item: Item) => number];

const passed = (item: Item) => checkAnswers(item).filter((check) => check.answer === "yes").length;
const fitScore = (item: Item) => {
  const at = FIT_ORDER.indexOf(item.fit ?? "");
  return at < 0 ? -FAR : -at;
};
const same = () => 0;
const shown = (item: Item) => {
  const [have = 0, asked = 1] = (item.skills ?? "0/1").split("/").map(Number);
  return have / asked;
};

const LINES: Record<PipelineKey, Line[]> = {
  find: [
    ["Why now?", (item) => item.why, same],
    ["How well do they fit?", (item) => item.fit ?? "Not known", fitScore],
    [
      "How many of your checks pass?",
      (item) => `${passed(item)} of ${checkAnswers(item).length}`,
      passed,
    ],
    ["How big are they?", (item) => `${teamSize(item).toLocaleString("en-US")} people`, same],
    [
      "Can you reach them?",
      (item) => (nobodyFound(item) ? "Nobody found yet" : `Yes, ${item.person}`),
      (item) => (nobodyFound(item) ? 0 : 1),
    ],
    ["Where are you with them?", (item) => item.stage ?? "New", same],
  ],
  job: [
    ["Why does it fit?", (item) => item.why, same],
    [
      "What do you show?",
      (item) => (item.skills ? `${item.skills.replace("/", " of ")} things` : "Not known"),
      shown,
    ],
    [
      "What is still missing?",
      (item) => item.missing ?? "Nothing",
      (item) => (!item.missing || item.missing === "Nothing" ? 1 : 0),
    ],
    ["Is it paid?", payOf, (item) => (payOf(item) === "Paid" ? 1 : 0)],
    ["Where?", jobPlace, same],
    ["When does it close?", (item) => item.closes ?? "Not said", (item) => -(item.daysLeft ?? FAR)],
  ],
  meet: [
    ["What do you share?", (item) => item.why, same],
    ["Why them?", (item) => item.fit ?? "Not known", fitScore],
    [
      "Are they open to talk?",
      (item) => item.sure ?? "Not known",
      (item) => (item.sure === "Says so" ? 1 : 0),
    ],
    [
      "Best way to write",
      (item) => item.way ?? "Not known",
      (item) => (item.way === "Email" ? 1 : 0),
    ],
    ["Where are they?", placeOf, same],
    ["Where are you with them?", (item) => item.stage ?? "New", same],
  ],
  map: [
    ["What does it show?", (item) => item.why, same],
    ["Which part of the market?", industryOf, same],
    [
      "When did they start?",
      (item) => item.started ?? "Not known",
      (item) => Number(item.started ?? 0),
    ],
    ["How big are they?", (item) => `${item.people ?? "Not known"} people`, same],
    [
      "Money",
      (item) => item.change ?? "Not public",
      (item) => (/raised|first money/i.test(item.change ?? "") ? 1 : 0),
    ],
    ["Do you watch them?", (item) => (item.watching ? "Yes" : "Not yet"), same],
  ],
};

function fromList(pipeline: PipelineKey, items: Item[]): Comparison {
  const rows: CompareRow[] = LINES[pipeline].map(([question, answer, score]) => ({
    question,
    answers: items.map(answer),
    best: bestOf(items.map(score)),
  }));
  const wins = items.map((_, place) => rows.filter((row) => row.best.includes(place)).length);
  const winner = bestOf(wins)[0] ?? 0;
  const first = items[winner];
  const count = wins[winner] ?? 0;
  return {
    title: COMPARE_STORIES[pipeline].title,
    items: items.map((item) => item.index),
    rows,
    winner,
    why: count
      ? `Best on ${count} of ${rows.length} questions. ${first?.why ?? ""}.`
      : "They are equal on every question. Start with the one you like most.",
  };
}

/** Reads `?items=4,5,10`. The usual three show when nothing useful is asked for. */
export function compareItems(
  pipeline: PipelineKey,
  items: Item[],
  asked: string,
): { comparison: Comparison; items: Item[] } | null {
  const find = (ids: number[]) =>
    ids.flatMap((id) => items.find((item) => item.index === id) ?? []);
  const story = COMPARE_STORIES[pipeline];
  const ids = asked ? asked.split(",").map(Number) : story.items;
  const chosen = find([...new Set(ids)]).slice(0, MOST);
  const isStory =
    chosen.length === story.items.length &&
    story.items.every((id) => chosen.some((item) => item.index === id));
  if (isStory) return { comparison: story, items: find(story.items) };
  if (chosen.length < LEAST) return null;
  return { comparison: fromList(pipeline, chosen), items: chosen };
}
