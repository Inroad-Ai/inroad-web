import { describe, expect, it } from "vitest";

import { answerSetup, readyQuestions } from "./setup-answers";
import { openLetter, signed } from "./setup-deliver";
import { othersLikeIt, REASONS, takeOut } from "./setup-leave-out";
import { patchRun, resultRows, runs } from "./setup-run";
import { closest, liveSeed } from "./setup-view";
import { PIPELINE_KEYS } from "./types";

const reason = (text: string) => {
  const found = REASONS.find.find((entry) => entry.text === text);
  if (!found) throw new Error(text);
  return found;
};

describe("leaving a result out", () => {
  it("takes the ones a reason also speaks against", () => {
    expect(othersLikeIt("find", 0, reason("They already know us"))).toEqual([]);
    expect(othersLikeIt("find", 0, reason("The reason is weak"))).toEqual([7]);
    expect(othersLikeIt("find", 5, reason("Wrong kind of company"))).toEqual([6]);
  });
  it("opens the next result and says when none is left", () => {
    expect(takeOut("find", 0, reason("The reason is weak"))).toBe(true);
    const run = runs.of("find").get();
    expect(resultRows("find", run)).not.toContain(0);
    expect(resultRows("find", run)).not.toContain(7);
    expect(run.at).toBe(1);
    patchRun("find", { out: [0, 1, 2, 3, 4, 5, 6] });
    expect(takeOut("find", 7)).toBe(false);
    patchRun("find", { out: [], at: 0 });
  });
});

describe("answers about a setup screen", () => {
  it("knows every ready question in every pipeline", () => {
    for (const pipeline of PIPELINE_KEYS)
      for (const step of ["say", "live", "first"] as const) {
        const run = runs.of(pipeline).get();
        const open = openLetter(pipeline, run, "Sara Malik");
        for (const question of readyQuestions(pipeline, step)) {
          const answer = answerSetup(question, { pipeline, step, run, open });
          expect(answer.unknown, `${pipeline} ${step} ${question}`).toBeUndefined();
          expect(answer.text).not.toMatch(/undefined|\.\./);
        }
      }
  });
  it("says so when it cannot answer", () => {
    const run = runs.of("find").get();
    const open = openLetter("find", run, "Sara Malik");
    expect(
      answerSetup("How tall is the moon", { pipeline: "find", step: "live", run, open }).unknown,
    ).toBe(true);
  });
});

describe("the open message", () => {
  it("is signed with the company only for customers", () => {
    expect(signed("find", "Sara Malik")).toBe("Sara Malik, Fernlight");
    expect(signed("job", "Hamza Raza")).toBe("Hamza Raza");
    expect(signed("find", "")).toBe("");
  });
});

describe("nothing fits", () => {
  it("is really empty in every pipeline and offers close ones", () => {
    for (const pipeline of PIPELINE_KEYS) {
      const seed = liveSeed(pipeline, "none");
      expect(seed && resultRows(pipeline, seed.run)).toEqual([]);
      expect(seed && closest(pipeline, seed.run).length).toBeGreaterThan(0);
    }
  });
});
