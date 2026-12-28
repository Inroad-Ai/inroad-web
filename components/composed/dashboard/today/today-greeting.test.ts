import { expect, it } from "vitest";

import { greetingFor } from "./today-greeting";

const at = (hour: number) => greetingFor(new Date(2026, 0, 1, hour));

it("fits the hour, also after midnight", () => {
  expect([0, 1, 4].map(at)).toEqual(["Hello", "Hello", "Hello"]);
  expect(at(5)).toBe("Good morning");
  expect(at(12)).toBe("Good afternoon");
  expect(at(18)).toBe("Good evening");
});
