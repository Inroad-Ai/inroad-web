import { beforeEach, describe, expect, it } from "vitest";

import { MAIL_APPS } from "./connections-data";
import { connect, connectionStores, mailApp, shownApps } from "./connections-store";
import { startFirstDay } from "./first-day";
import { decisionOpen } from "./first-tasks";
import { begin } from "./setup-begin";
import { factAt } from "./setup-facts";
import { bodyText, draftOf, finishLetter, rowFacts } from "./setup-letters";
import { readWishes } from "./setup-rewrite";
import { NEW_LETTER, patchRun, runs } from "./setup-run";
import { patchSetup, setupStore } from "./setup-store";
import { applyWishes } from "./setup-wishes";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { workStore } from "./work";

const EMAIL = "noor@repair.example";
const NOW = Date.UTC(2027, 0, 12, 6);
const BRISTOL = "Bike repair teachers in Bristol, I want to learn how to start a repair cafe";
const start = (picked: PipelineKey, text: string, known = false) =>
  begin({ text, picked, file: null, known }, EMAIL, NOW);
const runOf = (pipeline: PipelineKey) => runs.of(pipeline).get();

beforeEach(() => {
  setupStore.reset();
  for (const pipeline of PIPELINE_KEYS) {
    runs.of(pipeline).reset();
    workStore(pipeline).reset();
    connectionStores.of(pipeline).reset();
  }
});

const WORDS: Record<PipelineKey, string> = {
  find: "I sell honey to cafes",
  job: "Nurse in Leeds",
  meet: BRISTOL,
  map: "The pet food market",
};

it.each(PIPELINE_KEYS)("%s: the same words again keep every changed answer", (pipeline) => {
  start(pipeline, WORDS[pipeline]);
  patchRun(pipeline, { facts: { 0: "My own words" } });
  const before = runOf(pipeline);
  expect(start(pipeline, ` ${WORDS[pipeline]} `)).toEqual({ started: pipeline });
  expect(runOf(pipeline)).toEqual(before);
  expect(factAt(pipeline, runOf(pipeline), 0).value).toBe("My own words");
  start(pipeline, `${WORDS[pipeline]} please`);
  expect(runOf(pipeline).earlier?.facts).toEqual({ 0: "My own words" });
});

describe("a second pipeline", () => {
  it("knows what the person said in the first one", () => {
    start("find", "I sell a booking tool to swimming schools");
    start("meet", BRISTOL, true);
    expect(factAt("meet", runOf("meet"), 1).value).toBe("I sell a booking tool");
    expect(runOf("meet").halt).toBeNull();
  });
  it("asks once when nobody said it", () => {
    start("meet", BRISTOL, true);
    expect(runOf("meet").halt?.why).toBe("nosite");
  });
  it("uses what the person says now first", () => {
    start("find", "I sell a booking tool to swimming schools");
    start("meet", "I am a baker. Chefs in Leeds, for advice", true);
    expect(factAt("meet", runOf("meet"), 1).value).toBe("A baker");
  });
});

it("every page names the mailbox that was chosen in setup", () => {
  start("meet", BRISTOL);
  for (const app of MAIL_APPS) connect("meet", app, ["read", "send"], NOW);
  patchSetup({ mail: "Outlook" });
  startFirstDay("meet");
  const connections = connectionStores.of("meet").get();
  expect(mailApp(connections).name).toBe("Outlook");
  expect(connections.links.Gmail).toBeUndefined();
  expect(shownApps(connections).map((app) => app.name)).not.toContain("Gmail");
});

it("a reason that was said is not asked again on Home", () => {
  start("meet", BRISTOL);
  startFirstDay("meet");
  expect(decisionOpen("meet", workStore("meet").get())).toBe(false);
});

it("a person without an email is reached in the same way on both pages", () => {
  start("meet", BRISTOL);
  for (const row of [0, 1, 2, 3]) {
    const draft = draftOf("meet", runOf("meet"), row);
    if (rowFacts("meet", row).profile && draft && !draft.email)
      expect(draft.emailNote).toContain("LinkedIn");
  }
});

describe("the first message to the market", () => {
  const letter = (part = {}) => {
    const draft = draftOf("map", runOf("map"), 0);
    if (!draft) throw new Error("There is no message");
    return finishLetter(draft, { ...NEW_LETTER, ...part }, "");
  };
  beforeEach(() => {
    start("map", "Cargo bike rental for families in Lyon");
    patchRun("map", { facts: { 1: "Can a small shop earn money with it", 2: "A bike mechanic" } });
  });
  it("says who writes and asks only the person's own question", () => {
    const text = bodyText(letter());
    expect(text).toContain("I am a bike mechanic.");
    expect(text).toContain("Can a small shop earn money with it?");
    expect(text).not.toContain("What made you change");
    expect(text.match(/\?/g)).toHaveLength(1);
  });
  it.each([
    ["leave out what made you change and ask if she would do it again", true],
    ["leave out that I am a bike mechanic and ask if she would do it again", false],
  ])("only loses the line that was named: %s", (wish, staysMe) => {
    const { lines } = letter();
    const text = bodyText(letter(applyWishes(NEW_LETTER, lines, readWishes(wish, lines)).part));
    expect(text.includes("I am a bike mechanic.")).toBe(staysMe);
    expect(text).toContain("Can a small shop earn money with it?");
    expect(text).toMatch(/do it again\?/);
  });
});
