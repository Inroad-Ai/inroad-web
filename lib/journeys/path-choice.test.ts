import { describe, expect, it } from "vitest";

import type { IntakeEnding } from "@/lib/onboarding/intake";

import { decidePath } from "./path-choice";

const available = (id: string) => id !== "prep";
const ending = (over: Partial<IntakeEnding>): IntakeEnding => ({
  outcome: "confident",
  journey: "founder",
  label: "",
  reason: "You sell a product.",
  details: {},
  options: [],
  ...over,
});

describe("decidePath", () => {
  it("starts with the path picked on the home page, ahead of the conversation and recommender", () => {
    const choice = decidePath({
      intake: ending({ journey: "founder" }),
      recommendation: { status: "unclear", reason: "Add a little more." },
      keyword: "explore",
      available,
      preferred: "meet_people",
    });
    expect(choice).toMatchObject({ kind: "recommended", journey: "meet_people", assumed: false });
  });

  it("ignores a home page pick that is not available, and no pick at all", () => {
    const base = {
      intake: null,
      recommendation: { status: "unclear", reason: "Add a little more." } as const,
      keyword: "explore" as const,
      available,
    };
    expect(decidePath({ ...base, preferred: "prep" as never })).toEqual({
      kind: "unclear",
      reason: "Add a little more.",
    });
    expect(decidePath({ ...base, preferred: null })).toEqual({
      kind: "unclear",
      reason: "Add a little more.",
    });
  });

  it("never defaults to Job seeker when the sentence is unclear", () => {
    const choice = decidePath({
      intake: null,
      recommendation: { status: "unclear", reason: "Add a little more." },
      keyword: "job_seeker",
      available,
    });
    expect(choice).toEqual({ kind: "unclear", reason: "Add a little more." });
  });

  it("waits while the recommender is thinking", () => {
    expect(
      decidePath({
        intake: null,
        recommendation: { status: "thinking" },
        keyword: "explore",
        available,
      }),
    ).toBeNull();
  });

  it("uses the conversation's ending before asking the recommender", () => {
    const choice = decidePath({
      intake: ending({ outcome: "assumed" }),
      recommendation: { status: "unclear", reason: "x" },
      keyword: "job_seeker",
      available,
    });
    expect(choice).toMatchObject({ kind: "recommended", journey: "founder", assumed: true });
  });

  it("shows options, with no recommended path, when the conversation stayed unsure", () => {
    const choice = decidePath({
      intake: ending({
        outcome: "options",
        journey: "founder",
        options: [
          { journey: "founder", label: "Find customers", reason: "r1" },
          { journey: "prep", label: "Not live", reason: "r2" },
          { journey: "explore", label: "Explore a field", reason: "r3" },
        ],
      }),
      recommendation: { status: "idle" },
      keyword: "job_seeker",
      available,
    });
    expect(choice).toEqual({
      kind: "options",
      options: [
        { journey: "founder", label: "Find customers", reason: "r1" },
        { journey: "explore", label: "Explore a field", reason: "r3" },
      ],
    });
  });

  it("gives no options when the conversation ends on a path that is not offered", () => {
    const choice = decidePath({
      intake: ending({ journey: "general", options: [] }),
      recommendation: { status: "unclear", reason: "" },
      keyword: "explore",
      available: (id) => id !== "general",
      preferred: null,
    });
    expect(choice).toEqual({ kind: "options", options: [] });
  });

  it("keeps the general path's own name", () => {
    const choice = decidePath({
      intake: ending({ journey: "general", label: "Freelance clients" }),
      recommendation: { status: "idle" },
      keyword: "job_seeker",
      available,
    });
    expect(choice).toMatchObject({
      kind: "recommended",
      journey: "general",
      label: "Freelance clients",
    });
  });

  it("uses the recommender when there is no conversation", () => {
    const choice = decidePath({
      intake: null,
      recommendation: { status: "ready", journey: "meet_people", reason: "You want intros." },
      keyword: "job_seeker",
      available,
    });
    expect(choice).toMatchObject({ kind: "recommended", journey: "meet_people", assumed: false });
  });

  it("falls back to the keyword reading only when the recommender is down", () => {
    expect(
      decidePath({
        intake: null,
        recommendation: { status: "unavailable" },
        keyword: "explore",
        available,
      }),
    ).toEqual({ kind: "keyword", journey: "explore" });
    expect(
      decidePath({
        intake: null,
        recommendation: { status: "idle" },
        keyword: "prep" as never,
        available,
      }),
    ).toEqual({ kind: "keyword", journey: "job_seeker" });
  });
});
