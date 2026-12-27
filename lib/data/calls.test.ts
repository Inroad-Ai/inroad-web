import { describe, expect, it } from "vitest";

import type { Meeting, MeetPerson } from "@/lib/api-client/meet-people";

import {
  calendarFile,
  dateTile,
  dueLine,
  metLine,
  outcomeBody,
  readSummary,
  readyLine,
  whatToDo,
} from "./calls";

const meeting = (extra: Partial<Meeting> = {}): Meeting => ({
  id: "m1",
  person_id: "p1",
  starts_at: "2027-01-06T11:00:00+05:00",
  duration_minutes: 25,
  status: "planned",
  ...extra,
});

const person = (extra: Partial<Meeting> = {}): MeetPerson => ({
  id: "p1",
  name: "Hana Example",
  stage: "replied",
  is_new: false,
  has_draft: false,
  conversation: "met",
  meeting: meeting({ status: "done", ...extra }),
});

describe("calendarFile", () => {
  const now = new Date("2027-01-01T00:00:00Z");

  it("writes the times in UTC", () => {
    const file = calendarFile("Hana", meeting(), now) as string;
    expect(file).toContain("DTSTART:20270106T060000Z\r\n");
    expect(file).toContain("DTEND:20270106T062500Z\r\n");
    expect(file).toContain("DTSTAMP:20270101T000000Z\r\n");
  });

  it("escapes her text so it cannot add lines of its own", () => {
    const file = calendarFile(
      "Hana; Lee, \\ Co\nEND:VEVENT",
      meeting({ place: "Room 1\r\nBEGIN:VALARM" }),
      now,
    ) as string;
    expect(file).toContain("SUMMARY:Call with Hana\\; Lee\\, \\\\ Co\\nEND:VEVENT");
    expect(file).toContain("LOCATION:Room 1\\nBEGIN:VALARM");
    expect(file.match(/^END:VEVENT/gm)).toHaveLength(1);
  });

  it("folds long lines at 75 bytes", () => {
    const file = calendarFile("é".repeat(200), meeting(), now) as string;
    const encoder = new TextEncoder();
    for (const line of file.split("\r\n")) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    expect(file.replace(/\r\n /g, "")).toContain("é".repeat(200));
  });

  it("is null when the time cannot be read", () => {
    expect(calendarFile("Hana", meeting({ starts_at: "" }), now)).toBeNull();
    expect(dateTile("soon")).toBeNull();
  });
});

describe("after the call", () => {
  it("lists her open promises, the next step and who is left", () => {
    const todos = whatToDo(
      person({
        promises: [
          { text: "Send notes", done: false, by: "you" as const },
          { text: "Done one", done: true, by: "you" as const },
          { text: "Theirs", done: false, by: "them" },
        ],
        next_step: "Say hello in March",
      }),
      2,
      5,
    );
    expect(todos.map((todo) => todo.title)).toEqual([
      "Keep your promise to Hana",
      "Say hello in March",
      "Meet three more",
    ]);
  });

  it("words a promise as an action only when the name fits", () => {
    const now = new Date("2027-01-10T12:00:00");
    const todo = (text: string, due?: string) =>
      whatToDo(person({ promises: [{ text, done: false, by: "you", due }] }), 1, undefined, now)[0];
    expect(todo("Send the installer survey.")).toMatchObject({
      title: "Send Hana the installer survey",
      detail: "You promised",
    });
    expect(todo("Send the notes", "2027-01-05")?.detail).toBe("Five days late");
    for (const text of ["Send the notes to Mei", "Send a note for Hana", "Introduce Mei"]) {
      expect(todo(text)).toMatchObject({ title: "Keep your promise to Hana", detail: text });
    }
  });

  it("has nothing to do when nothing is open and the number is not known", () => {
    expect(whatToDo(person(), 1, undefined)).toEqual([]);
  });

  it("says the count only when it is known", () => {
    const now = new Date("2027-01-10T00:00:00Z");
    expect(metLine(meeting(), 2, 5, now)).toContain("25 minutes. You are two of five.");
    expect(metLine(meeting(), 2, undefined, now)).not.toContain("You are");
  });

  it("reads a suggested summary with every promise open", () => {
    const summary = readSummary({
      promises: [{ text: "B", by: "them", due: "2027-01-05" }],
      next_step: null,
      quote: "Hi",
      remember: [],
    });
    expect(summary.promises).toEqual([{ text: "B", by: "them", due: "2027-01-05", done: false }]);
    expect(summary.quote).toBe("Hi");
  });

  it("sends every field back, so nothing saved is reset", () => {
    const body = outcomeBody({
      notes: " They said: ask Mei. ",
      promises: [
        { text: " Send ", done: false, by: "you" },
        { text: "Call", done: true, by: "them", due: "2027-01-05" },
        { text: "  ", done: false, by: "you" },
      ],
      nextStep: " ",
      quote: null,
      remember: [],
    });
    expect(body).toEqual({
      notes: "They said: ask Mei.",
      promises: [
        { text: "Send", done: false, by: "you", due: null },
        { text: "Call", done: true, by: "them", due: "2027-01-05" },
      ],
      next_step: null,
      quote: null,
      remember: [],
    });
  });

  it("counts the checklist only when there is one", () => {
    expect(readyLine(undefined)).toBe("");
    expect(
      readyLine([
        { text: "a", done: true },
        { text: "b", done: false },
      ]),
    ).toBe("1 of 2 things ready");
  });
});

describe("a promise's day", () => {
  const now = new Date(2027, 0, 10, 12);
  const due = (day: string | null) =>
    dueLine({ text: "a", done: false, by: "you" as const, due: day }, now);

  it("says late, due or open", () => {
    expect(due("2027-01-05")).toEqual({ text: "Five days late", late: true });
    expect(due("2027-01-10").text).toBe("Due today");
    expect(due("2027-01-15").text).toBe("Due Friday");
    expect(due("2027-02-15").text).toBe("Due 15 Feb");
  });

  it("is open without a day, and done wins over late", () => {
    expect(due(null).text).toBe("Open");
    expect(due("soon").text).toBe("Open");
    expect(
      dueLine({ text: "a", done: true, by: "you" as const, due: "2027-01-01" }, now).text,
    ).toBe("Done");
  });
});
