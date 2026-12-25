import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import { wrongFact } from "./fact-check";
import { knowsStores } from "./knows-store";
import type { Knows } from "./knows-store";

const PRICE = "$49 a month for each agent";
const markPrice = (knows: Knows): Knows => ({
  ...knows,
  read: knows.read.map((fact) => (fact.text === PRICE ? { ...fact, wrong: true } : fact)),
});

describe("wrongFact", () => {
  const knows = knowsStores.of("find").get();
  const lines = DATA.find.thread.reply.map((line) => line.text);

  it("says nothing while every fact is right", () => {
    expect(lines.map((line) => wrongFact(line, knows)).join("")).toBe("");
  });

  it("finds the one line of the answer that uses the wrong price", () => {
    const found = lines.filter((line) => wrongFact(line, markPrice(knows)));
    expect(found).toHaveLength(1);
    expect(found[0]).toContain("$49 a month");
  });

  it("leaves other lines about months and agents alone", () => {
    expect(wrongFact("Your AI agent started last month.", markPrice(knows))).toBe("");
    expect(wrongFact("You hired four people for the chat team.", markPrice(knows))).toBe("");
  });
});
