import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { bestWay, whereItIs } from "./meet-row";

const person = (patch: Record<string, unknown> = {}) =>
  ({
    id: "p1",
    name: "Ada Example",
    sources: [],
    conversation: "none",
    ...patch,
  }) as unknown as MeetPerson;

describe("bestWay", () => {
  it("uses Email when an address exists", () => {
    expect(bestWay(person({ email: "ada@example.com", email_status: "verified" }))).toBe("Email");
  });

  it("says No email yet with no email and no public page", () => {
    expect(bestWay(person())).toBe("No email yet");
  });
});

describe("whereItIs", () => {
  it("answered is Answered", () => {
    expect(whereItIs(person({ conversation: "answered" })).label).toBe("Answered");
  });

  it("sent is Sent", () => {
    expect(whereItIs(person({ conversation: "sent" })).label).toBe("Sent");
  });

  it("new person is New", () => {
    expect(whereItIs(person({ is_new: true })).label).toBe("New");
  });

  it("else To write", () => {
    expect(whereItIs(person()).label).toBe("To write");
  });
});
