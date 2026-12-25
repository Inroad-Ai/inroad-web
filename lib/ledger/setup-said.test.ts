import { describe, expect, test } from "vitest";

import { saidFacts } from "./setup-said";
import type { PipelineKey } from "./types";

const CASES: [PipelineKey, string, Record<number, string>][] = [
  [
    "find",
    "I sell handmade shoes in Multan to shoe shops",
    { 0: "Handmade shoes in Multan", 1: "Shoe shops", 4: "Multan" },
  ],
  [
    "find",
    "I sell a tool that checks AI agents. Find me ten customers in Pakistan",
    { 0: "A tool that checks AI agents", 4: "Pakistan" },
  ],
  ["find", "I want customers for my product", { 0: "Product" }],
  ["find", "We make booking software for dentists.", { 0: "Booking software", 1: "Dentists" }],
  ["find", "acme.example. I want more customers", {}],
  ["job", "I am a nurse, find me a hospital job in Dubai", { 0: "Hospital job", 1: "Dubai" }],
  ["job", "Remote marketing internship", { 0: "Remote marketing internship", 1: "Remote" }],
  ["job", "I want a job", {}],
  [
    "meet",
    "I am a baker. I want to meet chefs in Lahore to learn how they started",
    { 0: "Chefs in Lahore", 1: "A baker", 2: "To learn how they started", 3: "Lahore" },
  ],
  ["meet", "I want to meet founders", { 0: "Founders" }],
  [
    "map",
    "Which parts of farming are growing",
    { 0: "Farming", 1: "Which parts of farming are growing" },
  ],
  ["map", "health tech", { 0: "Health tech" }],
  [
    "map",
    "I work in marketing. What is growing in retail in Pakistan?",
    { 0: "Retail", 1: "What is growing in retail in Pakistan", 2: "In marketing", 3: "Pakistan" },
  ],
];

describe("what a person typed", () => {
  test.each(CASES)("%s: %s", (pipeline, text, facts) => {
    const said = saidFacts(pipeline, text);
    const found = Object.fromEntries(Object.entries(said).filter(([, value]) => value));
    expect(found).toEqual(facts);
  });
  test("nothing typed gives nothing", () => expect(saidFacts("find", " ")).toEqual({}));

  test("reads a role that has no word like job in it", () => {
    expect(saidFacts("job", "Nurse in a hospital in Dubai")).toEqual({
      0: "Nurse in a hospital",
      1: "Dubai",
    });
    expect(saidFacts("job", "Remote")[0]).toBeUndefined();
  });
});
