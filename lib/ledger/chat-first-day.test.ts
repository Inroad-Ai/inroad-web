import { beforeEach, describe, expect, it } from "vitest";

import { dataFor } from "./account";
import { answerQuestion } from "./chat-answer";
import { suggested } from "./chat-suggested";
import { startFirstDay } from "./first-day";
import { knowsStores } from "./knows-store";
import { resumeStore } from "./own-resume";
import { skillsIn } from "./own-skills";
import { reportStores } from "./reports-store";
import { settingsStores } from "./settings-store";
import { END, patchRun, runs } from "./setup-run";
import type { Run } from "./setup-run";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { wordsStores } from "./words-store";
import { workStore } from "./work";
import { callFor } from "./work-prep";

const EXAMPLE_LIFE =
  /Nora|Saltbox|Priya|Hamza|Omar|Lin Wei|Bilal|2[47] Dec|told you this|14 jobs|18 companies|since Friday|due on Thursday|“Refund or complaint|Farah Nadeem said/;

function begin(pipeline: PipelineKey, run: Partial<Run> = {}) {
  workStore(pipeline).reset();
  runs.of(pipeline).reset();
  patchRun(pipeline, { startedAt: Date.now() - 60_000, base: END, ...run });
  startFirstDay(pipeline);
}

describe.each(PIPELINE_KEYS)("the first day of %s", (pipeline) => {
  beforeEach(() => begin(pipeline));

  it("answers every offered question from what is there now", () => {
    const work = workStore(pipeline).get();
    const asked = suggested(pipeline);
    expect(asked.length).toBeGreaterThan(10);
    for (const { question, about } of asked) {
      const found = answerQuestion(pipeline, work, question, about);
      expect(found.known, `${question} [${about}]`).toBe(true);
      expect(JSON.stringify(found), `${question} [${about}]`).not.toMatch(EXAMPLE_LIFE);
    }
  });

  it("knows only what setup said, and nobody else is in the account", () => {
    expect(JSON.stringify(knowsStores.of(pipeline).get())).not.toMatch(/You cut|You skipped|Dec/);
    expect(wordsStores.of(pipeline).get().taught).toEqual([]);
    const { people, card } = settingsStores.of(pipeline).get();
    expect(people).toEqual([]);
    expect(card).toBe("");
    expect(JSON.stringify(reportStores.of(pipeline).get())).not.toMatch(EXAMPLE_LIFE);
  });

  it("has no call with somebody from the example", () => {
    const { items } = workStore(pipeline).get();
    expect(callFor(pipeline, items, "")).toBeNull();
    for (const { id } of items) expect(callFor(pipeline, items, id)?.id).not.toBe("main");
  });
});

describe("a person with their own words", () => {
  it("has no resume of somebody else", () => {
    begin("job", { text: "nurse, Manchester" });
    expect(resumeStore.get().lines).toEqual([]);
    expect(JSON.stringify(knowsStores.of("job").get())).not.toContain("Lahore");
  });

  it("shows no likeness to somebody else in the list", () => {
    begin("job", { text: "nurse, Manchester" });
    const work = workStore("job").get();
    expect(JSON.stringify(work.items)).not.toMatch(/you ran two|your project|3\/3/);
    expect(JSON.stringify(work.board)).not.toMatch(/you ran two|your project/);
    expect(JSON.stringify(dataFor("job", work).rules)).not.toContain("Lahore");
  });

  it("counts skills in its own list only", () => {
    begin("job", { text: "nurse, Manchester" });
    const { items } = workStore("job").get();
    for (const skill of skillsIn(items, true, false)) {
      expect(skill.jobs).toBeLessThanOrEqual(items.length);
      expect(skill.shown).toBe(false);
    }
  });
});
