import { expect, it } from "vitest";

import { needsLine } from "./needs-you";

it("counts drafts and new opportunities together", () => {
  expect(needsLine(1, 0, "note")).toBe("1 note waits for you.");
  expect(needsLine(2, 0, "note")).toBe("2 notes wait for you.");
  expect(needsLine(0, 1, "note")).toBe("1 new opportunity for you.");
  expect(needsLine(1, 2, "note")).toBe("3 things need you: 1 note and 2 new opportunities.");
  expect(needsLine(0, 0, "note")).toBeNull();
});
