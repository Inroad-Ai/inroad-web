import { expect, it } from "vitest";

import { cityAndCountry } from "./city";

it("shows city and country only", () => {
  expect(cityAndCountry("Lahore, Punjab, Pakistan")).toBe("Lahore, Pakistan");
  expect(cityAndCountry("Berlin, Germany")).toBe("Berlin, Germany");
  expect(cityAndCountry("Singapore")).toBe("Singapore");
  expect(cityAndCountry("")).toBe("");
});
