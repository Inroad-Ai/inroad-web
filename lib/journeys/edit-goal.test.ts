import { describe, expect, it } from "vitest";

import type { Goal } from "@/lib/workspace/types";

import { editedJourney, newSites, planEdit } from "./edit-goal";

const goal = (text: string, extra: Partial<Goal> = {}): Goal => ({
  id: "1",
  text,
  journey: "founder",
  paused: false,
  createdAt: 0,
  ...extra,
});
const founder = goal("Find customers for adorox.com");

describe("editedJourney", () => {
  it("takes the person's own pick first", () => {
    expect(
      editedJourney(founder, "Crack a backend role", "explore", {
        status: "ready",
        journey: "job_seeker",
        reason: "",
      }),
    ).toBe("explore");
  });

  it("follows what the agent reads", () => {
    expect(
      editedJourney(founder, "Crack a backend role", null, {
        status: "ready",
        journey: "job_seeker",
        reason: "",
      }),
    ).toBe("job_seeker");
  });

  it("waits while the agent reads", () => {
    expect(editedJourney(founder, "Crack a backend role", null, { status: "thinking" })).toBeNull();
  });

  it("falls back to the words when the agent cannot answer", () => {
    expect(editedJourney(founder, "Crack a backend role", null, { status: "unavailable" })).toBe(
      "job_seeker",
    );
  });

  it("keeps the path when the words fit it too and the agent cannot answer", () => {
    const meet = goal("Meet climate founders", { journey: "meet_people" });
    expect(editedJourney(meet, "Meet biotech investors", null, { status: "unavailable" })).toBe(
      "meet_people",
    );
    expect(editedJourney(meet, "Find customers", null, { status: "unavailable" })).toBe("founder");
  });

  it("keeps the path when nothing says otherwise", () => {
    const words = "Adorox outreach for January";
    expect(editedJourney(founder, words, null, { status: "unavailable" })).toBe("founder");
    expect(editedJourney(founder, words, null, { status: "unclear", reason: "" })).toBe("founder");
    const other = goal("Plan a conference", { journey: "general" });
    expect(editedJourney(other, "Plan a big event", null, { status: "unclear", reason: "" })).toBe(
      "general",
    );
  });

  it("keeps the path of an unchanged sentence", () => {
    const job = goal("Find customers later", { journey: "job_seeker" });
    expect(editedJourney(job, " Find customers later ", null, { status: "unavailable" })).toBe(
      "job_seeker",
    );
  });
});

describe("planEdit", () => {
  it("replaces the goal when the path changes, even with the same words", () => {
    expect(planEdit(founder, "Crack a backend role", "job_seeker")).toEqual({ kind: "replace" });
    expect(planEdit(founder, founder.text, "explore")).toEqual({ kind: "replace" });
  });

  it("does nothing when nothing changed", () => {
    expect(planEdit(founder, ` ${founder.text} `, "founder")).toEqual({ kind: "none" });
  });

  it("only renames a job search, which runs on the profile", () => {
    const job = goal("Find a backend role", { journey: "job_seeker" });
    expect(planEdit(job, "Find a frontend role", "job_seeker")).toEqual({ kind: "rename" });
  });

  it("asks about a website it has not seen in the sentence", () => {
    expect(planEdit(founder, "Find customers for ledgerly.app", "founder")).toEqual({
      kind: "products",
    });
  });

  it("asks about another buyer or place for the same product", () => {
    expect(planEdit(founder, "Find dental clinics for adorox.com", "founder")).toEqual({
      kind: "buyers",
    });
  });

  it("only renames when the product, buyer and place stay the same", () => {
    expect(planEdit(founder, "Get customers for www.adorox.com", "founder")).toEqual({
      kind: "rename",
    });
  });

  it("searches again for other people, and not for the same ones", () => {
    const meet = goal("Meet climate founders", {
      journey: "meet_people",
      intent: { who: "climate founders", why: "advice", where: ["Lahore"] },
    });
    expect(planEdit(meet, "Meet fintech founders", "meet_people")).toEqual({
      kind: "search",
      intent: { who: "Fintech founders" },
    });
    expect(
      planEdit(meet, "Meet the climate founders", "meet_people", { who: "climate founders" }),
    ).toEqual({ kind: "rename" });
  });

  it("searches again for another industry", () => {
    const explore = goal("Explore fintech", {
      journey: "explore",
      intent: { industry: "Fintech" },
    });
    expect(
      planEdit(explore, "Explore climate tech", "explore", { industry: "Climate tech" }),
    ).toEqual({ kind: "search", intent: { industry: "Climate tech" } });
  });

  it("keeps the name of a path of its own", () => {
    const other = goal("Plan a conference", {
      journey: "general",
      intent: { what: "Plan a conference", kind: "Events" },
    });
    expect(planEdit(other, "Plan a small meetup", "general")).toEqual({
      kind: "search",
      intent: { what: "Plan a small meetup" },
    });
  });
});

describe("newSites", () => {
  it("ignores www and the ones already named", () => {
    expect(
      newSites("for a.app", "for www.a.app and b.app").map((s) => new URL(s).hostname),
    ).toEqual(["b.app"]);
  });
});
