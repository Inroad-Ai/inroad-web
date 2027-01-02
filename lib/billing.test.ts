import { expect, it, vi } from "vitest";

import type { Billing } from "@/lib/api-client/billing";

import { actionLine, automaticWorkUses, hasArrived, planLine, price } from "./billing";
import { announceRefusal, onRefusal } from "./payment-prompt";

const FREE: Billing = {
  enabled: true,
  pro: false,
  payment_failed: false,
  cancels_at_period_end: false,
  period_ends_at: null,
  balance: 0,
  automatic_work_paused: false,
  free_resets_at: "2027-02-01T00:00:00Z",
  pack_valid_days: 30,
  lots: [],
  actions: [],
  offers: [],
  recent: [],
};
const NOTHING = { balance: 0, lots: 0 };
const PRO: Billing = { ...FREE, pro: true, period_ends_at: "2027-02-10T12:00:00Z" };

it("writes prices the way people read them", () => {
  expect(price(1900)).toBe("$19");
  expect(price(1250)).toBe("$12.50");
});

it("says where the plan stands", () => {
  expect(planLine(FREE)).toBe("You are on Free.");
  expect(planLine(PRO)).toBe("You are on Pro. It renews on 10 February.");
  expect(planLine({ ...PRO, cancels_at_period_end: true })).toBe("Pro ends on 10 February.");
  expect(planLine({ ...PRO, payment_failed: true })).toContain("Update your card");
});

it("shows free uses before the cost in credits", () => {
  const draft = {
    action: "draft",
    credits: 1,
    free_limit: 5,
    free_used: 2,
    needs_pro: false,
  } as const;
  expect(actionLine(draft)).toBe("3 of 5 free left, then 1 credit each");
  expect(actionLine({ ...draft, free_limit: 0 })).toBe("1 credit each");
  expect(actionLine({ ...draft, credits: 0 })).toBe("Free");
  expect(actionLine({ ...draft, action: "ask_file", needs_pro: true })).toBe("Part of Pro");
});

it("says what work that starts by itself costs, in the prices of the day", () => {
  const price = (action: Billing["actions"][number]["action"], credits: number) => ({
    action,
    credits,
    free_limit: 0,
    free_used: 0,
    needs_pro: false,
  });
  const actions = [price("draft", 1), price("job_search", 12), price("customer_search", 20)];
  const text = automaticWorkUses({ ...FREE, actions });
  expect(text).toContain("after any free uses: 1 credit a draft, 12 credits a job search");
  expect(automaticWorkUses({ ...PRO, actions })).not.toContain("free uses");
});

it("knows when a payment has arrived", () => {
  const lot = { source: "pack", remaining: 350, expires_at: "2027-01-31T00:00:00Z" };
  expect(hasArrived("pack_small", NOTHING, FREE)).toBe(false);
  expect(hasArrived("pack_small", NOTHING, { ...FREE, balance: 350, lots: [lot] })).toBe(true);
  expect(hasArrived("pro", NOTHING, PRO)).toBe(false);
  expect(hasArrived("pro", NOTHING, { ...PRO, balance: 800 })).toBe(true);
});

it("announces only refusals about payment", () => {
  const heard = vi.fn();
  const stop = onRefusal(heard);
  announceRefusal("rate_limited", "Slow down");
  announceRefusal("out_of_credits", "Get credits");
  stop();
  announceRefusal("out_of_credits", "Nobody listens now");
  expect(heard.mock.calls).toEqual([["Get credits"]]);
});
