import { describe, expect, it } from "vitest";

import { openLabel } from "./open-label";

describe("openLabel", () => {
  it("names the result", () => {
    expect(openLabel("Harbour and Bean", "the best company")).toBe("Open Harbour and Bean");
    expect(openLabel("Kestrel Pay", "the best job", (name) => `the ${name} job`)).toBe(
      "Open the Kestrel Pay job",
    );
  });

  it("does not put a long or missing name on a button", () => {
    const long = "The Northern Association of Independent Bakers";
    expect(openLabel(long, "the best company")).toBe("Open the best company");
    expect(openLabel(" ", "the best company")).toBe("Open the best company");
  });
});
