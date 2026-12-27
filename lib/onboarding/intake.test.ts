import { describe, expect, it } from "vitest";

import {
  basisLabel,
  endingOf,
  foundFacts,
  NO_TALK,
  placeholderFor,
  recommendationOf,
  talkAfter,
  talkFromDraft,
  textFromConversation,
  viewOf,
} from "./intake";
import type { IntakeTurn } from "./types";

const turn = (over: Partial<IntakeTurn>): IntakeTurn =>
  ({ fallback: false, done: false, label: "", reason: "", questions: 0, ...over }) as IntakeTurn;

describe("viewOf", () => {
  it("shows the two fixed questions when the server says fallback", () => {
    expect(viewOf(turn({ fallback: true }))).toEqual({ kind: "fallback" });
  });

  it("shows the next question with its tap choices", () => {
    const view = viewOf(
      turn({ question: { asks: "goal", text: "What do you want?", choices: ["A job"] } }),
    );
    expect(view).toEqual({
      kind: "question",
      question: { asks: "goal", text: "What do you want?", choices: ["A job"] },
    });
  });

  it("shows the ending when done", () => {
    const view = viewOf(
      turn({ done: true, outcome: "assumed", journey: "explore", reason: "You are curious." }),
    );
    expect(view).toMatchObject({ kind: "ending", ending: { outcome: "assumed" } });
  });

  it("never leaves someone on an empty screen", () => {
    expect(viewOf(turn({ done: true }))).toEqual({ kind: "fallback" });
    expect(viewOf(turn({ question: { asks: "goal", text: "  ", choices: [] } }))).toEqual({
      kind: "fallback",
    });
  });
});

describe("textFromConversation", () => {
  it("keeps what the person wrote, in their words, and takes the goal from the card", () => {
    const text = textFromConversation(["I am a student.", "A summer internship."], {
      goal: { value: "a summer internship" },
    });
    expect(text.about).toBe("I am a student.\nA summer internship.");
    expect(text.goal).toBe("a summer internship");
  });

  it("falls back to the card's values after a reload", () => {
    const text = textFromConversation([], {
      situation: { value: "final year student" },
      goal: { value: "an internship" },
      field: { value: "design" },
    });
    expect(text).toEqual({ about: "final year student\ndesign", goal: "an internship" });
  });

  it("keeps both within what the API accepts", () => {
    const long = "word ".repeat(2000);
    const text = textFromConversation([long], { goal: { value: long } });
    expect(text.about.length).toBeLessThanOrEqual(4000);
    expect(text.goal.length).toBeLessThanOrEqual(120);
  });
});

describe("recommendationOf", () => {
  it("is the path screen's shape for a sure or assumed ending", () => {
    const ending = endingOf({
      outcome: "confident",
      journey: "general",
      label: "Freelance clients",
      reason: "r",
    })!;
    expect(recommendationOf(ending)).toMatchObject({
      status: "ready",
      journey: "general",
      label: "Freelance clients",
    });
  });

  it("is nothing for options, so no path is recommended", () => {
    const ending = endingOf({ outcome: "options", journey: "founder", reason: "r" })!;
    expect(recommendationOf(ending)).toBeNull();
  });
});

describe("foundFacts and basisLabel", () => {
  it("lists only rows with a value, with plain labels", () => {
    const facts = foundFacts([
      { key: "role", value: "Data analyst", basis: "likely" },
      { key: "github", value: null, basis: "likely" },
      { key: "company", value: " Northwind ", basis: "told" },
    ]);
    expect(facts).toEqual([
      { label: "Role", value: "Data analyst", basis: "likely" },
      { label: "Company", value: "Northwind", basis: "told" },
    ]);
    expect(basisLabel("likely")).toBe("Likely right");
    expect(basisLabel("guess")).toBe("A guess");
  });
});

describe("placeholderFor", () => {
  it("gives an example for each question and a default otherwise", () => {
    expect(placeholderFor("place")).toContain("relocate");
    expect(placeholderFor("field")).toContain("For example");
    expect(placeholderFor("constraints")).toBe(placeholderFor(null));
  });
});

describe("talkFromDraft", () => {
  it("restores the question, the card and every answer after a reload", () => {
    const talk = talkFromDraft({
      intake: { slots: { goal: { value: "a data job", basis: "told" } } },
      intake_question: { asks: "place", text: "Where would you like to work?" },
      intake_answers: ["I am a nurse in Lahore. I want a remote data job."],
    });

    expect(talk.question).toEqual({
      asks: "place",
      text: "Where would you like to work?",
      choices: [],
    });
    expect(talk.ending).toBeNull();
    expect(talk.slots.goal?.value).toBe("a data job");
    expect(textFromConversation([...talk.answers, "Remote"], talk.slots).about).toBe(
      "I am a nurse in Lahore. I want a remote data job.\nRemote",
    );
  });

  it("is empty for a draft with no conversation", () => {
    expect(talkFromDraft({})).toEqual(NO_TALK);
  });
});

describe("talkAfter", () => {
  const before = {
    question: { asks: "place", text: "Where?", choices: [] },
    ending: null,
    slots: { goal: { value: "a job", basis: "told" as const } },
    answers: ["I want a job"],
  };
  const ending = endingOf({ outcome: "assumed", journey: "founder" })!;

  it("adds the answer and keeps the card when the turn sends none", () => {
    const next = talkAfter(before, "Remote", turn({}), { kind: "ending", ending }, false);

    expect(next.answers).toEqual(["I want a job", "Remote"]);
    expect(next.slots).toBe(before.slots);
    expect([next.question, next.ending]).toEqual([null, ending]);
  });

  it("starts over when the person rewrote their answers", () => {
    const next = talkAfter(before, "I want customers", turn({}), { kind: "ending", ending }, true);

    expect(next.answers).toEqual(["I want customers"]);
    expect(next.slots).toEqual({});
  });
});
