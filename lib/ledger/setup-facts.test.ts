import { describe, expect, it } from "vitest";

import { INFO } from "./data";
import { factAt, honestDraft, isExample } from "./setup-facts";
import { answersOf, questionsFor } from "./setup-questions";
import { rowDraft } from "./setup-letters";
import { runs } from "./setup-run";
import type { Run } from "./setup-run";
import { EXAMPLE_FILE } from "./setup-seeds";
import { stepNote, stepsAt } from "./setup-steps";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";

const asked = (pipeline: PipelineKey, text: string, file = ""): Run => ({
  ...runs.of(pipeline).getInitial(),
  text,
  file,
});
const OWN: Record<PipelineKey, string> = {
  find: "I sell handmade shoes in Multan to shoe shops",
  job: "Nurse in a hospital in Dubai",
  meet: "I want to meet chefs in Lahore",
  map: "Which parts of farming are growing",
};
const plain = (text: string) => text.toLowerCase();

describe("where a fact came from", () => {
  it("only says that you told us what you really typed", () => {
    for (const pipeline of PIPELINE_KEYS)
      for (const text of [OWN[pipeline], "hello", ""]) {
        const run = asked(pipeline, text, text ? "" : "my-own-cv.pdf");
        INFO[pipeline].facts.forEach((_, index) => {
          const { value, source } = factAt(pipeline, run, index);
          if (source !== "You told us") return;
          for (const word of plain(value).match(/[a-z]{5,}/g) ?? [])
            expect(plain(`${text} to learn remote`), `${pipeline} ${value}`).toContain(word);
        });
      }
  });

  it("shows the words back and marks the rest as an example", () => {
    const run = asked("find", OWN.find);
    expect(factAt("find", run, 0).value).toMatch(/shoes/);
    expect(factAt("find", run, 1)).toEqual({ value: "Shoe shops", source: "You told us" });
    expect(factAt("find", run, 4).value).toBe("Multan");
    expect(factAt("find", run, 2).source).toMatch(/^Example/);
    expect(factAt("map", asked("map", OWN.map), 0).value).toMatch(/farming/i);
  });

  it("knows our own examples", () => {
    for (const pipeline of PIPELINE_KEYS) {
      expect(isExample(pipeline, asked(pipeline, INFO[pipeline].example))).toBe(true);
      expect(isExample(pipeline, asked(pipeline, OWN[pipeline]))).toBe(false);
    }
    expect(isExample("job", asked("job", INFO.job.example, "my-own-cv.pdf"))).toBe(false);
    expect(isExample("job", asked("job", INFO.job.example, EXAMPLE_FILE))).toBe(true);
  });

  it("never calls the words of our example person yours in a message", () => {
    for (const pipeline of PIPELINE_KEYS) {
      const draft = rowDraft(pipeline, 0);
      if (!draft) continue;
      const [, ...mine] = honestDraft(pipeline, asked(pipeline, OWN[pipeline]), draft).groups;
      for (const { source } of mine.flatMap((group) => group.proofs))
        expect(source).toBe("Example, not from you");
    }
  });
});

describe("the two questions", () => {
  it("are filled in with typed words only", () => {
    const text = "I sell a tool that checks AI agents. Find me ten customers in Pakistan";
    const ask = questionsFor("find", asked("find", text));
    expect(ask.firstValue).toMatch(/checks AI agents/i);
    expect(ask.secondValue).toBe("");
    expect(questionsFor("find", asked("find", "hello")).firstValue).toBe("");
    expect(questionsFor("map", asked("map", OWN.map)).title).toMatch(/farming/i);
  });

  it("leave only the chosen group of buyers on", () => {
    const run = asked("find", "I sell a tool");
    expect(answersOf("find", run, "A tool", "Support teams").off).toEqual([1, 2]);
  });
});

describe("the steps", () => {
  it("do not speak of a website when there is none", () => {
    const steps = stepsAt("find", "done", 12, 12, asked("find", OWN.find));
    expect(steps.map((step) => step.text).join(" ")).not.toMatch(/page|website|fernlight/i);
  });

  it("follow a fact that was changed", () => {
    const run = { ...asked("find", INFO.find.example), facts: { 2: "From $99 a month" } };
    expect(stepNote("find", run, 2)).toBe("You said: From $99 a month");
  });
});
