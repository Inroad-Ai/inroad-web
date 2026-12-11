import { describe, expect, it } from "vitest";

import { companyById } from "./fixtures";
import {
  dataQuality,
  hiringLabel,
  moveStage,
  removeStage,
  rolesFor,
  sortCompanies,
  stageLine,
  toggle,
} from "./jobseeker-state";

describe("jobseeker state", () => {
  const ledgerline = companyById("ledgerline")!;
  const quarry = companyById("quarry")!;

  it("names the role for a verified opening", () => {
    expect(hiringLabel(ledgerline)).toBe("Hiring for Senior Backend Engineer, Metering");
  });

  it("never calls a funding signal hiring", () => {
    expect(hiringLabel(quarry)).toBe("Possible signal");
  });

  it("puts added roles first", () => {
    const role = { ...ledgerline.roles[0], id: "x", title: "New" };
    expect(rolesFor(ledgerline, [{ companyId: "ledgerline", role }])[0].title).toBe("New");
  });

  it("moves and removes stages", () => {
    const moved = moveStage({}, "a", "Contacted");
    expect(moved.a.stage).toBe("Contacted");
    expect(removeStage(moved, "a")).toEqual({});
  });

  it("toggles a list", () => {
    expect(toggle(["a"], "a")).toEqual([]);
    expect(toggle([], "a")).toEqual(["a"]);
  });

  it("describes a stage without delivery wording", () => {
    const line = stageLine({ stage: "Contacted", since: Date.now() });
    expect(line).not.toMatch(/delivered|opened|read/i);
  });

  it("sorts by fit", () => {
    const ids = sortCompanies([quarry, ledgerline], "fit").map((c) => c.id);
    expect(ids).toEqual(["ledgerline", "quarry"]);
  });

  it("summarises data quality", () => {
    expect(dataQuality(ledgerline).total).toBe(ledgerline.facts.length);
  });
});
