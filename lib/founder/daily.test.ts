import { describe, expect, it } from "vitest";

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import {
  funnel,
  goingOut,
  isFirstDay,
  needsYes,
  newestFirst,
  thisWeek,
  waitingLine,
} from "./daily";
import type { Lead } from "./leads";

const contact = (status: FounderContact["status"], change: Partial<FounderContact> = {}) =>
  ({ person_id: status, status, ...change }) as unknown as FounderContact;

const customer = (name: string, change: Partial<FounderCustomer> = {}) =>
  ({
    kind: "company",
    name,
    rank: 1,
    contact: { route: "none", people_found: false },
    ...change,
  }) as unknown as FounderCustomer;

const nobody = (name: string, change: Partial<FounderCustomer> = {}): Lead => ({
  customer: customer(name, change),
  contact: null,
  state: "none",
  stage: "not_started",
});

describe("Home", () => {
  it("is the first day until something goes out", () => {
    expect(isFirstDay([contact("draft"), contact("none")])).toBe(true);
    expect(isFirstDay([contact("scheduled")])).toBe(false);
    expect(isFirstDay([contact("replied")])).toBe(false);
  });

  it("counts each stage of the funnel", () => {
    const steps = funnel(8, [contact("draft"), contact("sent"), contact("replied")]);
    expect(steps.map((step) => step.count)).toEqual([8, 3, 2, 1, 0]);
  });

  it("counts a yes as written, sent, answered and a customer", () => {
    const written = contact("draft", { customer_key: "x", product_id: "p1" });
    const calls = [{ person_id: "draft", starts_at: null, meeting_status: null, result: "won" }];
    const steps = funnel(8, [written], calls as never);
    expect(steps.map((step) => step.count)).toEqual([8, 1, 1, 1, 1]);
  });

  it("lists booked calls with the emails of the week", () => {
    const now = new Date("2026-12-28T00:00:00Z");
    const people = [
      contact("sent", { person_id: "a", name: "Ada" }),
      contact("scheduled", { name: "Priya", scheduled_for: "2026-12-31T09:00:00Z" }),
    ];
    const call = { person_id: "a", meeting_status: "planned" as const, result: null };
    const items = thisWeek(people, [{ ...call, starts_at: "2026-12-29T15:00:00Z" }], now);
    expect(items.map((item) => item.key)).toEqual(["call-a", "email-scheduled"]);
    expect(thisWeek(people, [{ ...call, starts_at: "2027-02-01T15:00:00Z" }], now)).toHaveLength(1);
  });

  it("says what waits", () => {
    expect(waitingLine(1, 6)).toBe("1 reply and 6 emails wait for you.");
    expect(waitingLine(0, 1)).toBe("1 email waits for you.");
    expect(waitingLine(0, 0)).toBe("Nothing waits for you.");
  });

  it("keeps a place for the company to decide on, but not one still being checked", () => {
    const drafts = [1, 2, 3, 4].map(() => contact("draft"));
    const items = needsYes(drafts, [nobody("A", { checking: true }), nobody("B")]);
    expect(items.map((item) => item.kind)).toEqual(["email", "email", "decide"]);
    expect(items[2]).toMatchObject({ customer: { name: "B" } });
  });

  it("puts the latest finds first", () => {
    const found = newestFirst([
      customer("old", { found_at: "2026-12-01T00:00:00Z" }),
      customer("new", { found_at: "2026-12-20T00:00:00Z" }),
    ]);
    expect(found.map((c) => c.name)).toEqual(["new", "old"]);
  });

  it("lists only what goes out this week", () => {
    const now = new Date("2026-12-28T00:00:00Z");
    const soon = contact("scheduled", { scheduled_for: "2026-12-30T09:00:00Z" });
    const later = contact("scheduled", { scheduled_for: "2027-01-20T09:00:00Z" });
    expect(goingOut([later, soon], now)).toEqual([soon]);
  });
});
