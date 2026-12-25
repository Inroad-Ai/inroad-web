import { beforeEach, describe, expect, it } from "vitest";

import { doNow } from "./actions-list";
import { INFO } from "./data";
import { askPeopleAgain, changesStore, pickPeople } from "./own-changes";
import { SKILLS } from "./own-skills";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { changeWork, moveCard, openTasks, sendMessage, workStore } from "./work";
import { addPortfolio, approvalsFor } from "./work-approvals";
import { ensureLetter } from "./work-letters";
import { nextStep } from "./work-next";
import { callFor, tellHowItWent } from "./work-prep";
import { firstAnswer, sendAnswer } from "./work-reply";
import { MAIN_CALL_WITH, PORTFOLIO, nextIsOver } from "./work-settled";
import { MAIN, threadFor } from "./work-threads";
import { boardNoteNow, cardNow, weekNow } from "./work-truth";

/** What a person reads about their work on Home, Tasks, the board and History. */
function everywhere(pipeline: PipelineKey) {
  const work = workStore(pipeline).get();
  const { draftWord } = INFO[pipeline];
  const seen: string[] = [];
  const steps: string[] = [];
  for (let turn = 0; turn < 20; turn += 1) {
    const step = nextStep(pipeline, work, { later: [], seen, answers: {} });
    if (!step) break;
    seen.push(step.id);
    steps.push(step.title);
  }
  return {
    big: steps.join(" | "),
    asks: approvalsFor(pipeline, work, draftWord, "")
      .map(({ title, why }) => `${title} ${why}`)
      .join(" | "),
    week: weekNow(pipeline, work)
      .map(({ text }) => text)
      .join(" | "),
    tasks: openTasks(work)
      .map(({ title, about, due }) => `${title}, ${about}, ${due}`)
      .join(" | "),
    board: work.board
      .flatMap((column) => column.cards.map((card) => cardNow(pipeline, work, column.id, card)))
      .map(({ name, sub }) => `${name}: ${sub}`)
      .join(" | "),
    history: work.history[0]?.title ?? "",
  };
}

function send(id: string) {
  ensureLetter("job", id);
  return sendMessage("job", id);
}

function mainCall(pipeline: PipelineKey) {
  const work = workStore(pipeline).get();
  const call = callFor(pipeline, work.items, "");
  if (!call) throw new Error("no call");
  return call;
}

beforeEach(() => {
  changesStore.reset();
  for (const pipeline of PIPELINE_KEYS) workStore(pipeline).reset();
});

describe("one thing done closes the line everywhere", () => {
  it("picks a number, and asks again", () => {
    expect(everywhere("map").asks).toContain("Two sources");
    expect(everywhere("map").tasks).toContain("Pick the right number");
    const undo = pickPeople("260");
    const after = everywhere("map");
    expect(after.asks).not.toContain("Two sources");
    expect(after.tasks).not.toContain("Pick the right number");
    expect(after.history).toContain("You picked 260");
    undo();
    expect(everywhere("map").asks).toContain("Two sources");
    expect(everywhere("map").tasks).toContain("Pick the right number");
    pickPeople("210");
    askPeopleAgain();
    expect(everywhere("map").asks).toContain("Two sources");
    expect(everywhere("map").tasks).toContain("Pick the right number");
  });

  it("asks Beacon Maps for a week more", () => {
    const undo = send("offer-week");
    const after = everywhere("job");
    const said = "You asked for a week more today";
    expect(after.asks).not.toContain("Beacon Maps");
    expect(after.week).toContain(said);
    expect(after.tasks).toContain(`Answer the offer, ${said}, 15 January`);
    expect(after.board).toContain(`Beacon Maps: ${said}`);
    expect(after.history).toContain("Iris Holt");
    expect(boardNoteNow("job", workStore("job").get(), "shipped")).toContain("15 January");
    expect(nextIsOver(workStore("job").get(), "Beacon Maps waits for your answer")).toBe(true);
    undo();
    expect(everywhere("job").asks).toContain("Beacon Maps");
    expect(everywhere("job").tasks).toContain("Answer the offer, Beacon Maps, Friday");
  });

  it("says yes to the offer", () => {
    send("offer-yes");
    const after = everywhere("job");
    expect(after.asks).not.toContain("Beacon Maps");
    expect(after.tasks).not.toContain("Answer the offer");
    expect(after.week).toContain("You said yes to Beacon Maps");
    expect(after.board).toContain("Beacon Maps: You said yes today");
  });

  it("keeps the offer open after a question, and says so", () => {
    send("offer-question");
    const after = everywhere("job");
    expect(after.asks).toContain("You asked them a question today");
    expect(after.tasks).toContain("Answer the offer");
    expect(after.board).toContain("Beacon Maps: You asked them a question today");
  });

  it.each(["find", "job", "meet"] as const)("closes a call that is over in %s", (pipeline) => {
    const name = MAIN_CALL_WITH[pipeline];
    const prepares = /Prepare (the call|the interview|for)/;
    const work = () => workStore(pipeline).get();
    const quick = () =>
      doNow(pipeline, work(), changesStore.get())
        .map((entry) => entry.name)
        .join(" | ");
    expect(everywhere(pipeline).tasks).toMatch(prepares);
    expect(quick()).toMatch(prepares);
    const undo = tellHowItWent(pipeline, mainCall(pipeline), "It went well.");
    const after = everywhere(pipeline);
    expect(after.tasks).not.toMatch(prepares);
    expect(quick()).not.toMatch(prepares);
    expect(after.week).toContain("You talked to");
    expect(after.board).toContain(`${name}: You talked today`);
    expect(after.big).not.toMatch(/call|interview/i);
    undo();
    expect(everywhere(pipeline).tasks).toMatch(prepares);
    const card = work()
      .board.flatMap(({ cards }) => cards)
      .find((entry) => entry.name === name);
    const last = work().board.at(-1);
    if (!card || !last) throw new Error("no card");
    changeWork(pipeline, (now) => moveCard(now, card.id, last.id));
    expect(everywhere(pipeline).tasks).not.toMatch(prepares);
  });

  it.each(PIPELINE_KEYS)("closes the main answer in %s", (pipeline) => {
    const who = threadFor(pipeline, MAIN).who;
    const first = who.replace(/^Dr /, "").split(" ")[0] ?? who;
    const undo = sendAnswer(pipeline, MAIN, firstAnswer(pipeline, MAIN));
    const after = everywhere(pipeline);
    expect(after.asks).not.toContain(first);
    expect(after.tasks).not.toMatch(new RegExp(`(Answer|Pick a time with|Read what) ${first}`));
    expect(after.history).toContain(first);
    undo();
    expect(everywhere(pipeline).tasks).toContain(first);
  });

  it("adds the portfolio link", () => {
    expect(everywhere("job").tasks).toContain("Add a portfolio link");
    const undo = addPortfolio("job", "hamza.example/work");
    const after = everywhere("job");
    expect(after.asks).not.toContain("portfolio");
    expect(after.tasks).not.toContain("portfolio");
    expect(after.history).toContain("portfolio link");
    const task = workStore("job")
      .get()
      .tasks.find(({ id }) => id === "add-a-portfolio-link");
    expect(task).toMatchObject({ done: true, about: "3 jobs ask for it" });
    undo();
    expect(everywhere("job").asks).toContain("portfolio");
    expect(everywhere("job").tasks).toContain("Add a portfolio link");
  });
});

it("counts every missing skill the way the list does", () => {
  const { items } = workStore("job").get();
  const missing = SKILLS.filter((skill) => !skill.shown);
  expect(missing.map(({ name }) => name)).toContain(PORTFOLIO);
  for (const { name, jobs } of missing)
    expect([name, items.filter((item) => item.missing === name).length]).toEqual([name, jobs]);
});
