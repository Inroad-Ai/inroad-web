import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import {
  boardOf,
  callIsOver,
  callTime,
  cardAge,
  composeLink,
  firstWords,
  headline,
  historySteps,
  monthChoices,
  needsToday,
  notNowBar,
  stillToMeet,
  toLocalInput,
  toUtc,
} from "./conversations";

const person = (id: string, extra: Partial<MeetPerson> = {}): MeetPerson => ({
  id,
  name: id,
  stage: "new",
  is_new: false,
  has_draft: false,
  conversation: "none",
  ...extra,
});

const meeting = (starts_at: string) => ({
  id: starts_at,
  person_id: "x",
  starts_at,
  duration_minutes: 30,
  status: "planned" as const,
});

describe("boardOf", () => {
  it("files each person in one column and leaves out the ones not started or turned down", () => {
    const board = boardOf([
      person("none"),
      person("sent", { conversation: "sent" }),
      person("gone", { conversation: "answered", outcome: "wrong_person" }),
      person("met", { conversation: "met" }),
    ]);
    expect(board.sent.map((p) => p.id)).toEqual(["sent"]);
    expect(board.met.map((p) => p.id)).toEqual(["met"]);
    expect(board.answered).toEqual([]);
  });

  it("puts the next call first", () => {
    const board = boardOf([
      person("later", {
        conversation: "call_booked",
        meeting: meeting("2027-02-02T10:00:00Z"),
      }),
      person("soon", { conversation: "call_booked", meeting: meeting("2027-01-02T10:00:00Z") }),
    ]);
    expect(board.call_booked.map((p) => p.id)).toEqual(["soon", "later"]);
  });
});

describe("call time", () => {
  it("round trips her local time through UTC", () => {
    const utc = toUtc("2027-01-06T11:00");
    expect(utc).toMatch(/Z$/);
    expect(toLocalInput(utc)).toBe("2027-01-06T11:00");
  });

  it("has nothing for an empty or broken value", () => {
    expect(toUtc("")).toBeNull();
    expect(toUtc("soon")).toBeNull();
    expect(toLocalInput(null)).toBe("");
  });
});

describe("composeLink", () => {
  it("encodes the reply", () => {
    const url = new URL(composeLink("a@example.com", "Hi & thanks"));
    expect(url.searchParams.get("body")).toBe("Hi & thanks");
    expect(url.searchParams.get("to")).toBe("a@example.com");
  });
});

describe("a call's time", () => {
  it("is over only once its minutes have passed", () => {
    const call = meeting("2026-12-30T10:00:00Z");
    expect(callIsOver(call, Date.parse("2026-12-30T10:29:00Z"))).toBe(false);
    expect(callIsOver(call, Date.parse("2026-12-30T10:30:00Z"))).toBe(true);
  });

  it("shows the year only when it is not this year", () => {
    const now = new Date("2026-12-27T00:00:00Z");
    expect(callTime("2026-12-30T10:00:00Z", now)).not.toContain("2026");
    expect(callTime("2027-01-05T10:00:00Z", now)).toContain("2027");
  });
});

describe("who needs her today", () => {
  const now = Date.parse("2027-01-10T12:00:00Z");
  const done = (promises: { text: string; done: boolean; by: "you" | "them" }[]) => ({
    ...meeting("2027-01-01T10:00:00Z"),
    status: "done" as const,
    promises,
  });

  it("is a written message, an answer, a call that is over, or a promise she owes", () => {
    const names = needsToday(
      [
        person("w", { name: "Alex Ng", conversation: "written" }),
        person("a", { name: "Daniel Osei", conversation: "answered" }),
        person("b", {
          name: "Rafael Lima",
          conversation: "call_booked",
          meeting: meeting("2027-01-09T10:00:00Z"),
        }),
        person("c", {
          name: "Later Call",
          conversation: "call_booked",
          meeting: meeting("2027-02-09T10:00:00Z"),
        }),
        person("d", {
          name: "Hana Yousaf",
          conversation: "met",
          meeting: done([{ text: "Send notes", done: false, by: "you" as const }]),
        }),
        person("e", {
          name: "Jonas Weber",
          conversation: "met",
          meeting: done([{ text: "Theirs", done: false, by: "them" } as never]),
        }),
      ],
      now,
    );
    expect(names).toEqual(["Alex", "Daniel", "Rafael", "Hana"]);
  });

  it("reads as a sentence for any number of people", () => {
    expect(headline([])).toBe("Nobody needs you today");
    expect(headline(["Daniel"])).toBe("Daniel needs you today");
    expect(headline(["Daniel", "Hana"])).toBe("Daniel and Hana need you today");
    expect(headline(["Daniel", "Hana", "Mei", "Ines"])).toBe(
      "Daniel, Hana and 2 more need you today",
    );
  });
});

describe("a card's age", () => {
  const now = new Date(2027, 0, 10, 12);
  const at = (day: number) => new Date(2027, 0, day, 9).toISOString();

  it("counts calendar days, back for a message and ahead for a call", () => {
    expect(cardAge(person("a", { contacted_at: at(5) } as never), "sent", now)).toBe("5 days");
    expect(cardAge(person("a", { answered_at: at(10) } as never), "answered", now)).toBe("Today");
    expect(cardAge(person("a", { meeting: meeting(at(12)) }), "call_booked", now)).toBe(
      "In 2 days",
    );
    expect(cardAge(person("a", { meeting: meeting(at(9)) }), "met", now)).toBe("1 day");
  });

  it("says nothing without a date", () => {
    expect(cardAge(person("a"), "sent", now)).toBe("");
    expect(cardAge(person("a"), "written", now)).toBe("");
    expect(cardAge(person("a"), "met", now)).toBe("");
  });
});

describe("history", () => {
  const now = new Date(2027, 0, 10);

  it("shows only the steps that have a date, then the next step", () => {
    const steps = historySteps(
      {
        ...person("a"),
        answered_at: "2027-01-02T10:00:00Z",
        contacted_at: null,
        meeting: {
          ...meeting("2027-01-05T10:00:00Z"),
          status: "done",
          next_step: "Say hello again",
        },
      },
      now,
    );
    expect(steps.map((step) => step.label)).toEqual(["Answered", "Met", "Say hello again"]);
    expect(steps.at(-1)?.date).toBeNull();
  });

  it("is empty when nothing is dated, and a planned call is not a meeting", () => {
    expect(historySteps(person("a"), now)).toEqual([]);
    expect(historySteps({ ...person("a"), meeting: meeting("2027-01-05T10:00:00Z") }, now)).toEqual(
      [],
    );
  });
});

describe("still to meet", () => {
  it("is unknown without the number she wants, and gone once reached", () => {
    expect(stillToMeet(undefined, 2)).toBeNull();
    expect(stillToMeet(5, 5)).toBeNull();
    expect(stillToMeet(5, 2)).toEqual({
      title: "Three to go",
      text: "You want to meet five people",
    });
  });
});

describe("not now", () => {
  const now = new Date(2027, 0, 10);
  const said = (id: string, ask: string | null) =>
    ({
      ...person(id, { conversation: "sent" }),
      not_now: { since: "2027-01-01T00:00:00Z", ask_again_on: ask },
    }) as never;

  it("takes them out of the columns and counts them with the soonest month", () => {
    const people = [said("a", null), said("b", "2027-06-01")];
    expect(boardOf(people).sent).toEqual([]);
    expect(notNowBar(people, now)?.text).toBe("2 said not now. Ask again in June.");
  });

  it("names no month when none was picked, and has no bar when nobody said it", () => {
    expect(notNowBar([said("a", null)], now)?.text).toBe("1 said not now.");
    expect(notNowBar([person("a")], now)).toBeNull();
  });

  it("offers the coming months across the new year", () => {
    const months = monthChoices(new Date(2026, 11, 27), 2);
    expect(months.map((month) => month.value)).toEqual(["2027-01-01", "2027-02-01"]);
  });
});

it("cuts their answer at a word", () => {
  expect(firstWords("Yes, gladly.")).toBe("Yes, gladly.");
  expect(firstWords("one two three four", 10)).toBe("one two...");
});
