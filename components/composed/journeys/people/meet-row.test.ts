import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { bestWay, whereItIs } from "./meet-row";

const person = (patch: Record<string, unknown> = {}) =>
  ({ id: "p1", name: "Ada Example", sources: [], ...patch }) as unknown as MeetPerson;

describe("bestWay", () => {
  it("uses Email when an address exists", () => {
    expect(bestWay(person({ email: "ada@example.com", email_status: "verified" }))).toBe("Email");
  });

  it("says Not found yet with no email and no profile", () => {
    expect(bestWay(person())).toBe("Not found yet");
  });
});

describe("whereItIs", () => {
  it("replied is Answered", () => {
    expect(whereItIs(person({ stage: "replied" })).label).toBe("Answered");
  });

  it("contacted is Contacted", () => {
    expect(whereItIs(person({ stage: "contacted" })).label).toBe("Contacted");
  });

  it("new person is New", () => {
    expect(whereItIs(person({ is_new: true })).label).toBe("New");
  });

  it("else To write", () => {
    expect(whereItIs(person()).label).toBe("To write");
  });
});
