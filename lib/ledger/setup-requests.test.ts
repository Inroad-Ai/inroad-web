import { describe, expect, test } from "vitest";

import { gateFor } from "./setup-guess";
import { answersOf, questionsFor } from "./setup-questions";
import { runs } from "./setup-run";
import { reasonIndex, saidFacts } from "./setup-said";
import { startsAs, wordsFor } from "./setup-words";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";

/** With a place, without one, with a reason, and very short, for each pipeline. */
const REQUESTS: [PipelineKey, string, Record<number, string>][] = [
  [
    "meet",
    "Bakery owners in Leeds who bake with spelt flour, to learn from them",
    { 0: "Bakery owners in Leeds who bake with spelt flour", 2: "To learn from them", 3: "Leeds" },
  ],
  ["meet", "Chefs", { 0: "Chefs" }],
  ["meet", "Chefs in Lahore", { 0: "Chefs", 3: "Lahore" }],
  [
    "meet",
    "I'd like to talk to nurses in Harrogate because I want to become one",
    { 0: "Nurses", 2: "Because I want to become one", 3: "Harrogate" },
  ],
  [
    "meet",
    "Looking for a mentor to help me start a shop",
    { 0: "A mentor", 2: "To help me start a shop" },
  ],
  [
    "meet",
    "As a teacher, I want to meet authors of school books",
    { 0: "Authors of school books", 1: "A teacher" },
  ],
  [
    "meet",
    "Introduce me to florists. I run a small farm. I want to sell them my roses",
    { 0: "Florists", 1: "Run a small farm", 2: "To sell them my roses" },
  ],
  [
    "meet",
    "I want to ask beekeepers how they started",
    { 0: "Beekeepers", 2: "To ask how they started" },
  ],
  [
    "meet",
    "Bike repair teachers in Bristol, I want to learn how to start a repair cafe",
    { 0: "Bike repair teachers", 2: "To learn how to start a repair cafe", 3: "Bristol" },
  ],
  [
    "map",
    "Cargo bike rental for families in Lyon, should I start it?",
    { 0: "Cargo bike rental for families", 1: "Should I start it?", 3: "Lyon" },
  ],
  ["job", "Nurse in Leeds", { 0: "Nurse", 1: "Leeds" }],
  ["job", "I need a part time job in a bakery", { 0: "Part time job in a bakery" }],
  ["job", "Accountant", { 0: "Accountant" }],
  [
    "job",
    "Find me a teaching job near Harrogate, because I am moving there",
    { 0: "Teaching job", 1: "Harrogate" },
  ],
  ["find", "I sell honey in Leeds to cafes", { 0: "Honey in Leeds", 1: "Cafes", 4: "Leeds" }],
  ["find", "Honey for cafes", { 0: "Honey", 1: "Cafes" }],
  ["find", "Honey", { 0: "Honey" }],
  [
    "find",
    "We make oat milk for schools. I want buyers because we just started",
    { 0: "Oat milk", 1: "Schools" },
  ],
  ["map", "Coffee shops in Leeds", { 0: "Coffee shops", 3: "Leeds" }],
  ["map", "I want to understand the pet food market", { 0: "Pet food" }],
  ["map", "Bakeries", { 0: "Bakeries" }],
  [
    "map",
    "Explore home care for older people in Harrogate, I run a care agency",
    { 0: "Home care for older people", 2: "Run a care agency", 3: "Harrogate" },
  ],
];

const told = (pipeline: PipelineKey, text: string) =>
  Object.fromEntries(Object.entries(saidFacts(pipeline, text)).filter(([, value]) => value));

describe("the same thing said in other words", () => {
  test.each(REQUESTS)("%s: %s", (pipeline, text, facts) => {
    expect(told(pipeline, text)).toEqual(facts);
  });
  test("a word with a capital is not always a place", () => {
    for (const text of ["Experts in Marketing", "Tutors in English", "People who work in AI"])
      expect(saidFacts("meet", text)[3]).toBeUndefined();
    expect(saidFacts("job", "A job in South Africa")[1]).toBe("South Africa");
  });
});

describe("only what is missing is asked", () => {
  const run = (text: string) => ({ ...runs.of("meet").getInitial(), text });
  test("the reason is filled in from the words", () => {
    const text = "Bakery owners in Leeds, to learn from them";
    expect(gateFor("meet", text, false)).toBe("nosite");
    const ask = questionsFor("meet", run(text));
    expect([ask.firstValue, ask.secondValue]).toEqual(["", "To learn from them"]);
    expect(answersOf("meet", run(text), "Baker", ask.secondValue)).toMatchObject({
      why: 0,
      facts: { 1: "Baker", 2: "To learn from them" },
    });
  });
  test("nothing is asked when both are said", () => {
    expect(gateFor("find", "I sell honey to cafes", false)).toBe("");
    expect(gateFor("meet", "I am a baker. Chefs in Leeds, for advice", false)).toBe("");
  });
  test("a reason stands for one ready answer, or for none", () => {
    expect(["To learn", "To find work", "To start something", "To help"].map(reasonIndex)).toEqual([
      0, 1, 2, 3,
    ]);
    expect(reasonIndex("To sell them my roses")).toBe(-1);
  });
});

describe("the pipeline that was picked starts", () => {
  const old = { text: "I want a design job in Lahore", picked: null, file: null };
  test.each(PIPELINE_KEYS)("%s wins over the words", (key) => {
    for (const text of ["any job", "meet founders", "acme.example", "the coffee market", ""])
      expect(startsAs({ text, picked: key, file: null }, "find")).toBe(key);
  });
  test("without a pick the words decide", () => {
    expect(startsAs(old, "meet")).toBe("job");
    expect(startsAs({ ...old, text: "" }, "meet")).toBe("meet");
  });
  test("an old request stays with its own pipeline", () => {
    expect(wordsFor(old, "job").text).toBe(old.text);
    for (const key of ["find", "meet", "map"] as const)
      expect(wordsFor(old, key)).toEqual({ text: "", picked: key, file: null });
  });
});
