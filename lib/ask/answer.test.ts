import { describe, expect, it } from "vitest";

import { answerQuestion, ASK_STARTERS } from "./answer";

const job = { journey: "job_seeker", goal: "A backend role in Europe" } as const;

describe("answerQuestion", () => {
  it("lists companies for a fit question, each with a link", () => {
    const answer = answerQuestion("Which companies fit me best?", job);
    const items = answer.blocks.flatMap((b) => (b.kind === "items" ? b.items : []));
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((i) => i.href.startsWith("/companies/"))).toBe(true);
  });

  it("does not read a week in the question as a request for changes", () => {
    const answer = answerQuestion("Which companies fit me best this week?", job);
    const items = answer.blocks.flatMap((b) => (b.kind === "items" ? b.items : []));
    expect(items.every((i) => i.href.startsWith("/companies/"))).toBe(true);
  });

  it("lists people when asked who to write to", () => {
    const answer = answerQuestion("Who should I write to first?", job);
    const items = answer.blocks.flatMap((b) => (b.kind === "items" ? b.items : []));
    expect(items.every((i) => i.href.startsWith("/contacts/"))).toBe(true);
  });

  it("turns a multi-step request into a plan", () => {
    const answer = answerQuestion("Find 10 more companies like Ledgerline", job);
    expect(answer.blocks.some((b) => b.kind === "plan")).toBe(true);
  });

  it("answers a request to contact someone with a draft to review, never a send", () => {
    const answer = answerQuestion("Draft a note to my top contact", job);
    const card = answer.blocks.find((b) => b.kind === "approval");
    expect(card).toBeDefined();
  });

  it("falls back to starters when it does not understand", () => {
    const answer = answerQuestion("zzz", job);
    expect(answer.followUps).toEqual(ASK_STARTERS.job_seeker.slice(0, 4));
  });

  it("gives the same answer to the same question", () => {
    expect(answerQuestion("What changed?", job)).toEqual(answerQuestion("What changed?", job));
  });
});
