import { describe, expect, test } from "vitest";

import { INFO } from "./data";
import {
  findLink,
  fitsExample,
  gateFor,
  guessPipeline,
  isPaidWork,
  meantSite,
  problemWith,
  twoWishes,
} from "./setup-guess";
import { PIPELINE_KEYS } from "./types";

const KNOWN = ["fernlight.example"];

describe("guessing the pipeline", () => {
  test.each(PIPELINE_KEYS)("the %s example is read right and starts at once", (key) => {
    const text = INFO[key].example;
    expect(guessPipeline(text)).toBe(key);
    expect(problemWith(text, null, KNOWN)).toBe("");
    expect(gateFor(key, text, false)).toBe("");
    expect(fitsExample(key, text)).toBe(true);
  });
  test("reads other ways to say it", () => {
    expect(guessPipeline("acme.com")).toBe("find");
    expect(guessPipeline("Introduce me to a mentor")).toBe("meet");
    expect(guessPipeline("What is growing in retail")).toBe("map");
    expect(guessPipeline("hello")).toBeNull();
    expect(guessPipeline("  ")).toBeNull();
  });
});

describe("what needs one more answer", () => {
  test("two wishes in one line", () => {
    const text = "Customers for my studio, or a design job";
    expect(twoWishes(text)?.map((wish) => wish.pipeline)).toEqual(["find", "job"]);
    expect(problemWith(text, null, KNOWN)).toBe("both");
    expect(problemWith(text, "find", KNOWN)).toBe("");
  });
  test("too vague", () => {
    expect(problemWith("hello", null, KNOWN)).toBe("vague");
    expect(problemWith("a job", null, KNOWN)).toBe("vague");
  });
  test("a link with a typo", () => {
    expect(findLink("see https://www.Fernlght.example/x")).toBe("fernlght.example");
    expect(meantSite("fernlght.example", KNOWN)).toBe("fernlight.example");
    expect(meantSite("acme.com", KNOWN)).toBe("");
    expect(problemWith("fernlght.example", null, KNOWN)).toBe("badlink");
  });
  test("an email is not a website", () => expect(findLink("write to me@acme.com")).toBe(""));
  test("paid work is read as finding customers", () => {
    expect(isPaidWork("I run a small studio and need clients for wedding films")).toBe(true);
    expect(isPaidWork("My first customers and clients")).toBe(false);
  });
  test("nothing to read, or a page we cannot open", () => {
    expect(gateFor("find", "I want customers for my product", false)).toBe("nosite");
    expect(gateFor("job", "my profile is linkedin.com/in/hamza", false)).toBe("blocked");
    expect(gateFor("job", "design job", true)).toBe("");
    expect(gateFor("map", "health tech", false)).toBe("nosite");
  });
});
