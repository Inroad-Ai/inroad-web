import { describe, expect, it } from "vitest";

import { navFor } from "./config";

const labels = (journey: Parameters<typeof navFor>[0]) => navFor(journey).main.map((i) => i.label);

describe("navFor", () => {
  it("gives explore its own areas and leaves out projects", () => {
    expect(labels("explore")).toEqual(["Home", "Discover", "Saved", "People", "Learn"]);
    expect(labels("explore")).not.toContain("Projects");
  });

  it("files the industry map under Discover and the people pages under People", () => {
    const items = navFor("explore").main;
    const on = (path: string) => items.filter((i) => i.match(path)).map((i) => i.label);
    expect(on("/explore/map")).toEqual(["Discover"]);
    expect(on("/explore/climate-tech/people")).toEqual(["People"]);
    expect(on("/explore/primer")).toEqual(["Learn"]);
  });

  it("gives a goal that fits no path its research page and nothing it does not have", () => {
    const items = navFor("general").main;
    expect(items.map((i) => i.label)).toEqual(["Home", "Discover", "Messages"]);
    expect(items.find((i) => i.label === "Discover")?.match("/goal")).toBe(true);
  });
});
