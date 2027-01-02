import { describe, expect, it } from "vitest";

import type { FounderRun } from "@/lib/api-client/client";

import { buildSteps } from "./build-steps";
import type { FounderIntent } from "./product";

const product = {
  product: { name: "Acme" },
  customer_types: [{ id: "a", name: "Clinics", kind: "place" }],
} as unknown as FounderIntent;
const run = (change: Partial<FounderRun>) =>
  ({ status: "running", customers: [], ...change }) as unknown as FounderRun;
const ids = (each: FounderRun | null, reading = false) =>
  buildSteps(product, each, reading).map((step) => step.id);

describe("buildSteps", () => {
  it("starts with the companies and ends with the product, whatever is running", () => {
    const orders = [ids(null, true), ids(run({})), ids(run({ status: "completed" }))];
    for (const order of orders) {
      expect([order[0], order.at(-1)]).toEqual(["companies", "product"]);
    }
  });

  it("does not say none were found when the search broke", () => {
    const steps = buildSteps(product, run({ status: "failed" }), false);
    const step = (id: string) => steps.find((each) => each.id === id);
    expect(step("companies")).toMatchObject({ state: "failed", count: null });
    expect(step("investors")).toMatchObject({ state: "waiting", count: null });
  });

  it("counts none once the search ended, and nothing while it runs", () => {
    const companies = (each: FounderRun) => buildSteps(product, each, false)[0];
    expect(companies(run({}))).toMatchObject({ state: "working", count: null });
    expect(companies(run({ status: "completed" }))).toMatchObject({ state: "done", count: 0 });
  });

  it("calls addresses found addresses, since Emails is the page of written emails", () => {
    const found = run({
      status: "completed",
      customers: [
        { contact: { email: { value: "hello@clinic.example" } } },
        { contact: { email: null } },
      ] as unknown as FounderRun["customers"],
    });
    expect(buildSteps(product, found, false).find((step) => step.id === "emails")).toMatchObject({
      label: "Email addresses",
      count: 1,
    });
  });
});
