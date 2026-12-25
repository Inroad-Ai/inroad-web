import { beforeEach, describe, expect, it } from "vitest";

import { dataFor, isNewAccount } from "./account";
import { connectionStores } from "./connections-store";
import { DATA } from "./data";
import { startFirstDay } from "./first-day";
import { FILTERS } from "./setup-rows";
import { decisionOpen } from "./first-tasks";
import { liveRuns } from "./live-run";
import { nothingYet } from "./nothing-yet";
import { briefStore } from "./own-brief";
import { changesStore, unreadChanges } from "./own-changes";
import { openRow } from "./setup-finish";
import { draftOf, rowFacts } from "./setup-letters";
import { END, NEW_LETTER, patchRun, resultRows, runs } from "./setup-run";
import { keepMessage, messageId } from "./setup-send";
import { patchSetup } from "./setup-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { openTasks, sendMessage, waitingMessages, workStore } from "./work";
import { approvalsFor, onTheWay } from "./work-approvals";
import { progressOf } from "./work-board";
import { greetingFor } from "./work-next";
import { riverSteps } from "./work-river";

const setUp = (pipeline: PipelineKey) => {
  runs.of(pipeline).reset();
  patchRun(pipeline, { startedAt: Date.now() - 60_000, base: END });
};
const work = (pipeline: PipelineKey) => workStore(pipeline).get();
const names = (pipeline: PipelineKey) =>
  resultRows(pipeline, runs.of(pipeline).get()).map((row) => rowFacts(pipeline, row).about);

beforeEach(() => {
  for (const pipeline of PIPELINE_KEYS) {
    workStore(pipeline).reset();
    connectionStores.of(pipeline).reset();
    setUp(pipeline);
  }
});

function expectOneStory(pipeline: PipelineKey) {
  const now = work(pipeline);
  const waiting = waitingMessages(now);
  const open = openTasks(now).filter((task) => task.now);
  const asks = approvalsFor(pipeline, now, "email");
  expect(asks).toHaveLength(open.length);
  expect(asks).toHaveLength(waiting.length + Number(decisionOpen(pipeline, now)));
  const cards = now.board.flatMap((column) => column.cards);
  expect(cards).toHaveLength(now.messages.length);
  expect(riverSteps(pipeline, now).every((step) => step.count >= 0)).toBe(true);
}

describe("the first day of a new account", () => {
  it.each(PIPELINE_KEYS)("%s holds only what setup found", (pipeline) => {
    startFirstDay(pipeline);
    const now = work(pipeline);
    expect(isNewAccount(now)).toBe(true);
    expect(now.items.map((item) => item.name)).toEqual(names(pipeline));
    expect(waitingMessages(now)).toHaveLength(1);
    expect(now.notifications).toEqual([]);
    expect(progressOf(pipeline, now)).toEqual({ done: 0, talking: 0 });
    const shipped = new Set(DATA[pipeline].history.map((entry) => entry.id));
    expect(now.history.some((entry) => shipped.has(entry.id))).toBe(false);
    expect(now.history.at(-1)?.title).toBe("You started this pipeline");
    expect(dataFor(pipeline, now).items).toHaveLength(now.items.length);
    expectOneStory(pipeline);
  });

  it.each(PIPELINE_KEYS)("%s says that the first message was sent", (pipeline) => {
    const run = runs.of(pipeline).get();
    const row = openRow(pipeline, run);
    const draft = draftOf(pipeline, run, row);
    if (!draft) throw new Error("no draft");
    keepMessage(pipeline, row, draft);
    const id = work(pipeline).messages.find((entry) => entry.draft.to === draft.to)?.id ?? "";
    sendMessage(pipeline, id);
    startFirstDay(pipeline);
    const now = work(pipeline);
    expect(waitingMessages(now)).toEqual([]);
    expect(now.board[1]?.cards).toHaveLength(1);
    expect(onTheWay(now)[0]?.title).toBe(`Sent to ${draft.to}`);
    expect(greetingFor(pipeline, now)).toBe(`Sent to ${draft.to}, we watch for a reply`);
    expect(now.history.some((entry) => entry.title.includes(draft.to))).toBe(true);
    expectOneStory(pipeline);
  });

  it.each(PIPELINE_KEYS)("%s keeps tasks and messages together, also after undo", (pipeline) => {
    startFirstDay(pipeline);
    const [message] = waitingMessages(work(pipeline));
    const undo = sendMessage(pipeline, message?.id ?? "");
    expectOneStory(pipeline);
    undo();
    expect(waitingMessages(work(pipeline))).toHaveLength(1);
    expectOneStory(pipeline);
  });

  it.each(PIPELINE_KEYS)("%s gets its message later when the work still runs", (pipeline) => {
    patchRun(pipeline, { startedAt: Date.now(), base: 2 });
    startFirstDay(pipeline);
    expect(work(pipeline).messages).toEqual([]);
    const run = runs.of(pipeline).get();
    const row = openRow(pipeline, run);
    const draft = draftOf(pipeline, run, row);
    if (!draft) throw new Error("no draft");
    keepMessage(pipeline, row, draft);
    expect(waitingMessages(work(pipeline))).toHaveLength(1);
    expect(work(pipeline).history[0]?.title).toContain(draft.to);
    expectOneStory(pipeline);
  });

  it.each(PIPELINE_KEYS)("%s leaves a pipeline that already runs as it is", (pipeline) => {
    startFirstDay(pipeline);
    sendMessage(pipeline, waitingMessages(work(pipeline))[0]?.id ?? "");
    const before = work(pipeline);
    startFirstDay(pipeline);
    expect(work(pipeline)).toBe(before);
  });

  it("keeps the question about the market when its company is not in the results", () => {
    const narrow = FILTERS.map.firstChoices.find((first) => {
      patchRun("map", { first });
      const rows = resultRows("map", runs.of("map").get());
      return rows.length > 0 && !rows.includes(0);
    });
    expect(narrow).toBeDefined();
    expect(resultRows("map", runs.of("map").get())).not.toContain(0);
    startFirstDay("map");
    expect(waitingMessages(work("map")).map(({ draft }) => draft.to)).toEqual(["Farah Nadeem"]);
    expectOneStory("map");
  });

  it.each(["find", "job", "meet"] as const)(
    "%s keeps a sent message when its row left the results, and drops one that waits",
    (pipeline) => {
      const run = runs.of(pipeline).get();
      const [first = 0, second = 1] = resultRows(pipeline, run);
      const write = (row: number) => {
        const draft = draftOf(pipeline, run, row);
        if (!draft) throw new Error("no draft");
        keepMessage(pipeline, row, draft);
        patchRun(pipeline, { letters: { ...runs.of(pipeline).get().letters, [row]: NEW_LETTER } });
        return messageId(pipeline, row, draft);
      };
      sendMessage(pipeline, write(first));
      write(second);
      patchRun(pipeline, { out: [first, second] });
      startFirstDay(pipeline);
      const now = work(pipeline);
      const { about } = rowFacts(pipeline, first);
      expect(now.messages.filter(({ status }) => status === "sent")).toHaveLength(1);
      expect(now.items.some(({ name }) => name === about)).toBe(true);
      expect(now.messages.some((m) => m.about === rowFacts(pipeline, second).about)).toBe(false);
      expectOneStory(pipeline);
    },
  );

  it("has only the apps that were connected in setup", () => {
    startFirstDay("find");
    expect(connectionStores.of("find").get().links).toEqual({});
    patchSetup({ mail: "Gmail" });
    startFirstDay("job");
    expect(Object.keys(connectionStores.of("job").get().links)).toEqual(["Gmail"]);
    patchSetup({ mail: "" });
  });

  it("leaves the other pipelines alone", () => {
    const before = work("job");
    startFirstDay("find");
    expect(work("job")).toBe(before);
    expect(isNewAccount(work("job"))).toBe(false);
    expect(dataFor("job", work("job"))).toBe(DATA.job);
  });

  it("shows empty pages where nothing happened yet", () => {
    startFirstDay("map");
    const account = {
      work: work("map"),
      live: liveRuns.of("map").get(),
      brief: briefStore.get(),
    };
    for (const page of ["reply", "done", "reports", "changes", "live", "brief", "prep"] as const)
      expect(nothingYet("map", page, account), page).toBe(true);
    expect(nothingYet("map", "list", account)).toBe(false);
    expect(unreadChanges(changesStore.get())).toBe(0);
  });
});
