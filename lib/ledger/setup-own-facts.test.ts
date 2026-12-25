import { describe, expect, test } from "vitest";

import { INFO } from "./data";
import { finishRun } from "./setup-finish";
import { draftOf } from "./setup-letters";
import { aboutMeLine, productLine, proofLine, questionLine, reasonLine } from "./setup-own-lines";
import { resultCells, resultWords } from "./setup-own-facts";
import { END, runs } from "./setup-run";
import type { Run } from "./setup-run";
import { EXAMPLE_FILE } from "./setup-seeds";
import { messageOf } from "./setup-send";
import { PIPELINE_KEYS } from "./types";
import type { Draft, PipelineKey } from "./types";
import { workStore } from "./work";

const asked = (pipeline: PipelineKey, facts: Run["facts"], part: Partial<Run> = {}): Run => ({
  ...runs.of(pipeline).getInitial(),
  text: INFO[pipeline].example,
  file: pipeline === "job" ? EXAMPLE_FILE : "",
  facts,
  ...part,
});
const textOf = (draft: Draft | null) =>
  draft
    ? [
        draft.subject,
        ...[...draft.body, ...draft.short].map(({ text }) => text),
        ...draft.groups.flatMap(({ proofs }) => proofs.map(({ quote }) => quote)),
      ].join("\n")
    : "";
const every = (pipeline: PipelineKey, facts: Run["facts"], part?: Partial<Run>) =>
  INFO[pipeline].rows.flatMap(
    (_, row) => draftOf(pipeline, asked(pipeline, facts, part), row) ?? [],
  );

/** One new answer for each fact, and what must be gone from every message because of it. */
const CHANGES: [PipelineKey, number, string, RegExp, RegExp | null][] = [
  [
    "find",
    0,
    "Online courses for nurses",
    /Fernlight|every step|your own conv|ten weakest|Checking/,
    /Online courses for nurses/,
  ],
  [
    "job",
    2,
    "Ran a 12-bed intensive care night shift",
    /clinic booking|12 patients|date button|know best|one test I ran/,
    /12-bed intensive care night shift/,
  ],
  ["job", 3, "Excel and SAP", /and so am I/, null],
  ["job", 1, "Lahore", /which suits me/, null],
  [
    "meet",
    1,
    "A baker in Leeds",
    /data engineer|five years|I worked on|I have used|hired two|happy to hear from data people|as you$/m,
    /a baker in Leeds/,
  ],
  ["meet", 2, "To sell them my bread", /three questions|questions help/, /to sell you my bread/i],
  ["map", 2, "A nurse", /in marketing/i, /a nurse/i],
  [
    "map",
    1,
    "Who pays for home care",
    /understand what|understand why|what is growing/,
    /Who pays for home care/,
  ],
  ["map", 0, "Fintech", /I counted/, null],
  ["map", 4, "Money raised", /I counted new/, null],
  ["map", 3, "Pakistan", /14 of|14 companies/, null],
];

describe("a fact that the person changed", () => {
  test.each(CHANGES)("%s %i, %s: the old words are gone", (pipeline, index, value, gone, own) => {
    const drafts = every(pipeline, { [index]: value });
    expect(drafts.length).toBeGreaterThan(3);
    for (const draft of drafts) {
      expect(textOf(draft)).not.toMatch(gone);
      if (own) expect(draft.body.map(({ text }) => text).join(" ")).toMatch(own);
      if (own) expect(draft.groups.at(-1)?.proofs.at(-1)?.source).toBe("You changed this");
    }
  });
  test("changes nothing else, and every line keeps its proof", () => {
    for (const pipeline of PIPELINE_KEYS)
      INFO[pipeline].facts.forEach((_, index) => {
        for (const draft of every(pipeline, { [index]: "Something else" })) {
          const ids = draft.groups.flatMap(({ proofs }) => proofs.map(({ id }) => id));
          for (const { proofId, text } of [...draft.body, ...draft.short]) {
            if (proofId) expect(ids).toContain(proofId);
            expect(text).not.toBe("");
          }
          expect(new Set(ids).size).toBe(ids.length);
          expect(draft.body.length).toBeGreaterThan(1);
        }
      });
    const plain = asked("find", {});
    expect(draftOf("find", plain, 0)?.body).toEqual(INFO.find.draft.body);
    expect(draftOf("find", { ...plain, facts: { 2: "From $99" } }, 0)?.body).toEqual(
      INFO.find.draft.body,
    );
  });
  test("an answer to our question is called told, not changed", () => {
    const run = asked("meet", { 1: "Nurse", 2: "To learn" }, { told: true });
    const draft = draftOf("meet", run, 0);
    expect(draft?.body.map(({ text }) => text)).toContain("I am a nurse.");
    expect(draft?.groups[1]?.proofs[0]?.source).toBe("You told us");
  });
  test("counts follow the place", () => {
    expect(textOf(draftOf("map", asked("map", { 3: "Pakistan" }), 0))).toContain("9 of 22");
  });
  test("a result does not call itself the same as a project that is not yours", () => {
    const run = asked("job", { 2: "Ran a night shift" });
    expect(resultWords("job", run, "Booking page work, same as your project")).toBe(
      "Booking page work",
    );
  });
  test("what is missing follows a changed fact", () => {
    const missing = (facts: Record<number, string>) =>
      [0, 1, 2, 3].map((row) => resultCells("job", asked("job", facts), row)[3]);
    expect(missing({})).toEqual(["Nothing", "Nothing", "Nothing", "Nothing"]);
    expect(missing({ 2: "Ran a night shift" })).toEqual([
      "Booking page work",
      "User tests",
      "Clinic work",
      "Nothing",
    ]);
    expect(missing({ 3: "Sketch" })[3]).toBe("Figma");
  });
  test("a message that was kept before the change gets the new words", () => {
    const store = runs.of("job");
    store.set(asked("job", {}, { startedAt: 1, base: END }));
    finishRun("job", 2);
    store.set((run) => ({ ...run, facts: { 2: "Ran a 12-bed night shift" } }));
    finishRun("job", 3);
    const kept = messageOf(workStore("job").get(), "quayside-tools")?.draft;
    expect(textOf(kept ?? null)).toContain("I ran a 12-bed night shift.");
    store.set((run) => ({ ...run, facts: {} }));
    finishRun("job", 4);
    expect(textOf(messageOf(workStore("job").get(), "quayside-tools")?.draft ?? null)).toContain(
      "Last spring I redesigned",
    );
  });
});

test("a few words become a sentence", () => {
  expect(proofLine("built an app for clinics.")).toBe("I built an app for clinics.");
  expect(proofLine("A shop with 400 orders")).toBe("My best proof so far: a shop with 400 orders.");
  expect(proofLine("I won a prize")).toBe("I won a prize.");
  expect(aboutMeLine("Accountant")).toBe("I am an accountant.");
  expect(aboutMeLine("In sales")).toBe("I work in sales.");
  expect(aboutMeLine("UX designer")).toBe("I am a UX designer.");
  expect(productLine("Checks invoices for errors")).toBe("Our product checks invoices for errors.");
  expect(productLine("A tool for bakers")).toBe("We sell a tool for bakers.");
  expect(reasonLine("To find a co-founder")).toBe("I am writing to find a co-founder.");
  expect(aboutMeLine("Bike mechanic")).toBe("I am a bike mechanic.");
  expect(aboutMeLine("Sell a booking tool")).toBe("I sell a booking tool.");
  expect(questionLine("where is money going?")).toBe("Where is money going?");
  expect(questionLine("the price of a day")).toBe("My question: the price of a day.");
});
