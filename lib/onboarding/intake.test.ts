import { describe, expect, it } from "vitest";

import {
  basisLabel,
  endingOf,
  foundFacts,
  placeholderFor,
  recommendationOf,
  textFromConversation,
  understandingWithCard,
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

describe("understandingWithCard", () => {
  const result = {
    about: [
      { label: "Name", value: "Sana", source: "told" as const },
      { label: "Location", value: "Karachi", source: "told" as const },
    ],
    goal: [
      { label: "Looking for", value: "customers", source: "told" as const },
      { label: "Timeline", value: "this quarter", source: "told" as const },
    ],
    confirm: null,
    meaning: "",
    suggested_journey: "founder" as const,
    fields: {
      target_roles: [],
      work_preference: [],
      regions: [],
      location: null,
      years_experience: null,
      skills: [],
    },
  };
  const slots = {
    situation: { value: "Building accounting software for small shops", basis: "told" as const },
    field: { value: "Accounting software", basis: "likely" as const },
    place: { value: "Karachi", basis: "told" as const },
    goal: { value: "Customers for my accounting software", basis: "told" as const },
  };

  it("puts what the conversation learned first and drops rows it already covers", () => {
    const merged = understandingWithCard(result, slots);

    expect(merged.about.map((row) => row.label)).toEqual(["What you do", "Field", "Where", "Name"]);
    expect(merged.goal.map((row) => row.label)).toEqual(["Looking for", "Timeline"]);
    expect(merged.goal[0]?.value).toBe("Customers for my accounting software");
  });

  it("keeps the reader's rows when the card says nothing about them", () => {
    const merged = understandingWithCard(result, { situation: slots.situation });

    expect(merged.about.map((row) => row.label)).toEqual(["What you do", "Name", "Location"]);
    expect(merged.goal.map((row) => row.label)).toEqual(["Looking for", "Timeline"]);
  });

  it("marks a guess as inferred and changes nothing without a card", () => {
    const guessed = understandingWithCard(result, { field: { value: "Retail", basis: "guess" } });

    expect(guessed.about[0]?.source).toBe("inferred");
    expect(understandingWithCard(result, undefined)).toBe(result);
  });
});

describe("understandingWithCard repeats", () => {
  it("drops a reader row that repeats a card value", () => {
    const result = {
      about: [{ label: "Role", value: "contadora", source: "told" }],
      goal: [],
    } as unknown as Parameters<typeof understandingWithCard>[0];

    const out = understandingWithCard(result, {
      situation: { value: "accountant", basis: "told" },
    });

    expect(out.about.map((row) => row.label)).toEqual(["What you do"]);
  });
});

describe("placeholderFor", () => {
  it("gives an example for each question and a default otherwise", () => {
    expect(placeholderFor("place")).toContain("relocate");
    expect(placeholderFor("field")).toContain("For example");
    expect(placeholderFor("constraints")).toBe(placeholderFor(null));
  });
});
