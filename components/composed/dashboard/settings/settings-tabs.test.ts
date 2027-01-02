import { describe, expect, it } from "vitest";

import { tabForHash } from "./settings-tabs";

describe("tabForHash", () => {
  it("defaults to you", () => {
    expect(tabForHash("")).toBe("you");
  });

  it("old goals hash opens pipelines", () => {
    expect(tabForHash("#goals")).toBe("pipelines");
  });

  it("cadence opens sending", () => {
    expect(tabForHash("#cadence")).toBe("sending");
  });

  it("routine opens when", () => {
    expect(tabForHash("#routine")).toBe("when");
  });

  it("connections stays connections", () => {
    expect(tabForHash("#connections")).toBe("connections");
  });

  it("your data opens data", () => {
    expect(tabForHash("#your-data")).toBe("data");
  });

  it("billing opens billing, where checkout sends people back", () => {
    expect(tabForHash("#billing")).toBe("billing");
  });

  it("unknown hash opens you", () => {
    expect(tabForHash("#constructor")).toBe("you");
  });
});
