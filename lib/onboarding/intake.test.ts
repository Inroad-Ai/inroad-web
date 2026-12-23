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

describe("understandingWithCard repeats", () => {
  const rows = (values: string[]) =>
    ({
      about: values.map((value, i) => ({ label: `Row ${i}`, value, source: "told" as const })),
      goal: [],
    }) as unknown as Parameters<typeof understandingWithCard>[0];
  const shown = (field: string, values: string[]) =>
    understandingWithCard(rows(values), { field: { value: field, basis: "told" } })
      .about.slice(1)
      .map((row) => row.value);

  it("compares whole words, so a short value does not hide unrelated rows", () => {
    const values = ["Chairman", "Retail manager", "Ukraine", "Karachi"];

    expect(shown("AI", values)).toEqual(values);
  });

  it("still drops a row that says what the card says", () => {
    expect(shown("Healthcare", ["healthcare.", "Healthcare in Lahore", "Health"])).toEqual([
      "Health",
    ]);
    expect(shown("C++", ["C#", "C++"])).toEqual(["C#"]);
  });
});
