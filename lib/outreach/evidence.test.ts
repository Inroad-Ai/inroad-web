import { describe, expect, it } from "vitest";

import { evidenceChip } from "./evidence";

describe("evidenceChip", () => {
  it("names how much can be said", () => {
    expect(evidenceChip({ status: "ready", strength: 3 })?.label).toBe("Strong evidence");
    expect(evidenceChip({ status: "ready", strength: 2 })?.label).toBe("Some evidence");
    expect(evidenceChip({ status: "thin", strength: 1 })?.label).toBe("Thin evidence");
    expect(evidenceChip({ status: "needs_context", strength: null })?.label).toBe("Needs context");
  });

  it("shows nothing when the server sent no badge", () => {
    expect(evidenceChip(undefined)).toBeNull();
    expect(evidenceChip(null)).toBeNull();
  });
});
