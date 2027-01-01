import { describe, expect, it } from "vitest";

import { buildSteps } from "./build-steps";

const states = (progress: Parameters<typeof buildSteps>[0]) =>
  buildSteps(progress).steps.map((s) => s.state);

describe("buildSteps", () => {
  it("starts on the first step before anything is reported", () => {
    expect(states(null)).toEqual(["running", "pending", "pending", "pending"]);
    expect(buildSteps(null).minutesLeft).toBe(4);
  });

  it("says how many websites are read", () => {
    const { steps, minutesLeft } = buildSteps({
      step: "collect",
      sites_read: 13,
      sites_total: 26,
    });
    expect(steps[1]).toMatchObject({ state: "running", detail: "13 of 26 websites read" });
    expect(steps[0].state).toBe("done");
    expect(minutesLeft).toBe(2);
  });

  it("puts every late step in the last one and never says 0 minutes", () => {
    expect(states({ step: "publish" })).toEqual(["done", "done", "done", "running"]);
    expect(buildSteps({ step: "publish" }).minutesLeft).toBe(1);
  });

  it("does not break on a step it does not know or a count over the total", () => {
    expect(states({ step: "something-new" })[0]).toBe("running");
    expect(buildSteps({ step: "collect", sites_read: 90, sites_total: 20 }).minutesLeft).toBe(1);
  });
});
