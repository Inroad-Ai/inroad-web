import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { boardOf, composeLink, toLocalInput, toUtc } from "./conversations";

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
