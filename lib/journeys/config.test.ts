import { describe, expect, it } from "vitest";

import { navFor } from "./config";

const labels = (journey: Parameters<typeof navFor>[0]) => navFor(journey).main.map((i) => i.label);

describe("navFor", () => {
  it("leaves out the explore areas that are not open", () => {
    expect(labels("explore")).not.toContain("People");
    expect(labels("explore")).not.toContain("Projects");
    expect(labels("explore")).toContain("Discover");
  });
});
