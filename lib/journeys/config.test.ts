import { describe, expect, it } from "vitest";

import { navFor } from "./config";

const labels = (journey: Parameters<typeof navFor>[0]) => navFor(journey).main.map((i) => i.label);

describe("navFor", () => {
  it("leaves out the explore areas that are not open", () => {
    expect(labels("explore")).not.toContain("People");
    expect(labels("explore")).not.toContain("Projects");
    expect(labels("explore")).toContain("Discover");
  });

  it("gives a goal that fits no path its research page and nothing it does not have", () => {
    const items = navFor("general").main;
    expect(items.map((i) => i.label)).toEqual(["Home", "Discover", "Messages"]);
    expect(items.find((i) => i.label === "Discover")?.match("/goal")).toBe(true);
  });
});
