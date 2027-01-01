import { describe, expect, it } from "vitest";

import { JOURNEY_ORDER } from "@/lib/journeys/suggest";

import * as copy from "./landing-copy";
import { STEP_EXAMPLES } from "./step-examples";

const { LANDING } = copy;

const all = JSON.stringify([...Object.values(copy), STEP_EXAMPLES]);

describe("landing copy", () => {
  it("has copy for each of the four offered pipelines", () => {
    for (const id of JOURNEY_ORDER) expect(Object.keys(LANDING)).toContain(id);
  });

  it("has search samples for each offered pipeline", () => {
    for (const id of JOURNEY_ORDER) {
      expect(copy.SEARCH[id as copy.LandingPipeline].samples.length).toBeGreaterThan(0);
    }
  });

  it("shows the design student only to someone looking for a job", () => {
    for (const id of JOURNEY_ORDER) {
      const example = JSON.stringify(STEP_EXAMPLES[id as copy.LandingPipeline]);
      expect(/student|intern/i.test(example)).toBe(id === "job_seeker");
    }
  });

  it("names no AI suppliers or keys", () => {
    expect(all).not.toMatch(/api key|model key|openai|gemini|groq|modelscope/i);
  });

  it("uses no em dash", () => {
    expect(all).not.toContain("\u2014");
  });

  it("links each official social account over https", () => {
    expect(copy.SOCIAL_LINKS.map((link) => link.label)).toEqual(["LinkedIn", "X", "Instagram"]);
    for (const link of copy.SOCIAL_LINKS) expect(link.href).toMatch(/^https:\/\//);
  });

  it("makes no voice claim", () => {
    expect(all).not.toMatch(/voice|microphone|talk instead/i);
  });
});
