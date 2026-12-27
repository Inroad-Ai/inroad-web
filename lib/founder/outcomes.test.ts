import { describe, expect, it } from "vitest";

import type { FounderContact } from "@/lib/api-client/client";

import type { FounderCallSummary } from "./calls-api";
import { contactStage, reachedByCompany, reachedOf } from "./outcomes";

const call = (person_id: string, change: Partial<FounderCallSummary> = {}): FounderCallSummary => ({
  person_id,
  starts_at: "2027-01-06T15:00:00Z",
  meeting_status: "planned",
  result: null,
  ...change,
});

const contact = (person_id: string, customer_key: string, product_id = "p1") =>
  ({ person_id, customer_key, product_id, status: "sent" }) as unknown as FounderContact;

describe("reachedOf", () => {
  it("is a customer after a yes and a call while one is booked", () => {
    expect(reachedOf(call("a", { result: "won" }))).toBe("customer");
    expect(reachedOf(call("a"))).toBe("call");
    expect(reachedOf(call("a", { result: "no" }))).toBeNull();
    expect(reachedOf(call("a", { starts_at: null }))).toBeNull();
  });
});

describe("reachedByCompany", () => {
  it("keeps the yes over another person's call, for this product only", () => {
    const reached = reachedByCompany(
      [contact("a", "x"), contact("b", "x"), contact("c", "y", "p2")],
      [call("a", { result: "won" }), call("b"), call("c")],
      "p1",
    );
    expect([...reached]).toEqual([["x", "customer"]]);
  });
});

describe("contactStage", () => {
  it("puts a call ahead of the message and drops a no", () => {
    const calls = new Map([
      ["a", call("a")],
      ["b", call("b", { result: "no" })],
    ]);
    expect(contactStage(contact("a", "x"), calls)).toBe("call_booked");
    expect(contactStage(contact("b", "x"), calls)).toBeNull();
    expect(contactStage(contact("c", "x"), calls)).toBe("sent");
  });
});
