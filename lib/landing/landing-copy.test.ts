import { describe, expect, it } from "vitest";

import { JOURNEY_ORDER } from "@/lib/journeys/suggest";

import { HERO_NOTE, LANDING, POINTS } from "./landing-copy";

const all = JSON.stringify([LANDING, POINTS, HERO_NOTE]);

describe("landing copy", () => {
  it("has copy for each of the four offered pipelines", () => {
    for (const id of JOURNEY_ORDER) expect(Object.keys(LANDING)).toContain(id);
  });

  it("uses no em dash", () => {
    expect(all).not.toContain("\u2014");
  });

  it("makes no voice claim", () => {
    expect(all).not.toMatch(/voice|microphone|talk instead/i);
  });
});
