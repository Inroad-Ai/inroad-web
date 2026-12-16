import { describe, expect, it } from "vitest";

import { chooseJourney } from "./recommend";

describe("chooseJourney", () => {
  it("lets the person's own pick win over everything", () => {
    expect(
      chooseJourney("founder", { status: "ready", journey: "job_seeker", reason: "r" }, "explore"),
    ).toBe("founder");
  });

  it("uses the agent's recommendation once it has one", () => {
    expect(
      chooseJourney(null, { status: "ready", journey: "founder", reason: "r" }, "job_seeker"),
    ).toBe("founder");
  });

  it("falls back to the keyword reading only when the agent cannot answer", () => {
    expect(chooseJourney(null, { status: "unavailable" }, "job_seeker")).toBe("job_seeker");
    expect(chooseJourney(null, { status: "thinking" }, "job_seeker")).toBeNull();
    expect(chooseJourney(null, { status: "unclear", reason: "more" }, "job_seeker")).toBeNull();
  });
});
