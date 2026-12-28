import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api-client/client";

import { lookupProblem } from "./lookup-problem";

describe("lookupProblem", () => {
  it("offers to connect a finder when none is connected", () => {
    const problem = lookupProblem(
      new ApiError("Connect an enrichment connector", 400, "no_enrichment_provider_connected"),
    );
    expect(problem).toEqual({
      text: "No email finder is connected yet, so we could not look.",
      connect: true,
    });
  });

  it("says when the finder's account is empty, and offers another", () => {
    const text = "Your Hunter account has no searches left.";
    expect(lookupProblem(new ApiError(text, 409, "provider_out_of_credit"))).toEqual({
      text,
      connect: true,
    });
  });

  it("gives the monthly limit in our own words, with nothing to connect", () => {
    const text = "You have used all 50 contact lookups for this month. They reset on the 1st.";
    expect(lookupProblem(new ApiError(text, 429, "enrichment_cap_reached"))).toEqual({
      text,
      connect: false,
    });
  });

  it("does not blame the finder for a lost connection", () => {
    expect(lookupProblem(new TypeError("Failed to fetch")).connect).toBe(false);
  });
});
