import { describe, expect, it } from "vitest";

import { JOURNEY_ORDER } from "@/lib/journeys/suggest";

import * as copy from "./landing-copy";

const { LANDING } = copy;

const all = JSON.stringify(Object.values(copy));

describe("landing copy", () => {
  it("has copy for each of the four offered pipelines", () => {
    for (const id of JOURNEY_ORDER) expect(Object.keys(LANDING)).toContain(id);
  });

  it("has search samples for each offered pipeline", () => {
    for (const id of JOURNEY_ORDER) {
      expect(copy.SEARCH[id as copy.LandingPipeline].samples.length).toBeGreaterThan(0);
    }
  });

  it("uses no em dash", () => {
    expect(all).not.toContain("\u2014");
  });

  it("makes no voice claim", () => {
    expect(all).not.toMatch(/voice|microphone|talk instead/i);
  });
});
