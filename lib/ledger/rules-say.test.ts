import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import { LEVELS } from "./rules-preview";
import { answerFor, readRules } from "./rules-say";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";

const START = [3, 3, 3, 3, 3];
const short = (pipeline: PipelineKey, text: string, values = START) => {
  const { steps, missed, unsure } = readRules(pipeline, text, values);
  return [
    ...steps.map((step) => (step.kind === "slider" ? `${step.index}=${step.value}` : step.text)),
    ...missed.map((part) => `? ${part}`),
    ...unsure.map(({ word }) => `?? ${word}`),
  ];
};

describe("readRules", () => {
  it.each(PIPELINE_KEYS)("moves each rule of %s the way the sentence says", (pipeline) => {
    DATA[pipeline].rules.sliders.forEach(({ name }, index) => {
      const small = name.charAt(0).toLowerCase() + name.slice(1);
      const other = (index + 1) % 5;
      const next = DATA[pipeline].rules.sliders[other]?.name ?? "";
      expect(short(pipeline, `${name} matters most`)).toEqual([`${index}=5`]);
      expect(short(pipeline, `${name} matters more`)).toEqual([`${index}=4`]);
      expect(short(pipeline, `${name} matters less`)).toEqual([`${index}=2`]);
      expect(short(pipeline, `Ignore ${small}`)).toEqual([`${index}=1`]);
      expect(short(pipeline, `do not count ${small}`)).toEqual([`${index}=1`]);
      expect(short(pipeline, `don't count ${small}`)).toEqual([`${index}=1`]);
      expect(short(pipeline, `${name} does not matter`)).toEqual([`${index}=1`]);
      expect(short(pipeline, `do not ignore ${small}`)).toEqual([`${index}=4`]);
      expect(short(pipeline, `${name} matters most, ignore ${next}`)).toEqual([
        `${index}=5`,
        `${other}=1`,
      ]);
      expect(short(pipeline, `ignore ${next} but ${small} matters most`)).toEqual([
        `${other}=1`,
        `${index}=5`,
      ]);
    });
  });

  it("does what was typed in the market", () => {
    expect(short("map", "money raised matters most, ignore open jobs")).toEqual(["1=5", "2=1"]);
    expect(short("map", "ignore news and open jobs")).toEqual(["4=1", "2=1"]);
    expect(short("map", "money raised and open jobs matter most")).toEqual(["1=5", "2=5"]);
    expect(short("map", "news is not so important")).toEqual(["4=2"]);
    expect(short("map", "money raised matters more than news")).toEqual(["1=4"]);
  });

  it("adds a thing that is no rule to what is left out", () => {
    expect(short("find", "hotels are not worth it")).toEqual(["Hotels"]);
    expect(short("find", "ignore hotels, schools and banks")).toEqual([
      "Hotels",
      "Schools",
      "Banks",
    ]);
    expect(short("find", "I don't want hotels or schools")).toEqual(["Hotels", "Schools"]);
    expect(short("job", "small teams matter most")).toEqual(["3=5"]);
    expect(short("job", "skip night shifts")).toEqual(["Night shifts"]);
    expect(short("meet", "skip people who sell courses")).toEqual(["People who sell courses"]);
    expect(short("map", "do not count vet clinics")).toEqual(["Vet clinics"]);
    expect(short("map", "ignore companies from Dubai")).toEqual(["Companies from Dubai"]);
  });

  it("counts something from outside when it is asked for by name", () => {
    expect(readRules("map", "count medical devices", START).steps).toEqual([
      { kind: "in", text: "Medical devices" },
    ]);
  });

  it.each([
    "hello",
    "purple",
    "I am not sure",
    "I have no idea",
    "ignore it",
    "ignore everything but news",
    "skip schools except Pinegrove",
    "what about the weather",
  ])("changes nothing for “%s”", (text) => {
    for (const pipeline of PIPELINE_KEYS) {
      const said = readRules(pipeline, text, START);
      expect(said.steps).toEqual([]);
      expect(answerFor(said, LEVELS, [], "ignore news")).toMatch(
        /^We did not understand .*Nothing changed/,
      );
    }
  });

  it("asks when a word fits more than one rule", () => {
    const said = readRules("find", "support matters most", START);
    expect(said.steps).toEqual([]);
    expect(answerFor(said, LEVELS, [], "")).toContain("can mean Hiring for support or");
  });

  it("does the part it understands and names the other", () => {
    const said = readRules("map", "ignore news. purple", START);
    expect(said.steps).toHaveLength(1);
    expect(answerFor(said, LEVELS, [], "")).toBe(
      "News: ignore. We did not understand “purple”. That part changed nothing.",
    );
  });
});
