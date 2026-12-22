import { describe, expect, it } from "vitest";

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
import type { Company, HiringLevel, Role } from "./types";

const ROLE: Role = {
  id: "r-1",
  title: "Senior Backend Engineer",
  where: "Remote",
  postedDaysAgo: 3,
  evidence: "Careers page",
  fit: 80,
  evidenceKind: "careers",
};

function company(id: string, level: HiringLevel, score: number, roles: Role[]): Company {
  return {
    id,
    name: id,
    domain: `${id}.test`,
    oneLiner: "",
    city: "",
    context: "job",
    score,
    hiring: { level },
    inShort: "",
    facts: [{ label: "Founded", text: "2020", source: "verified", readDaysAgo: 2 }],
    reasons: [],
    mentions: [],
    roles,
    product: { description: "", customers: [] },
    similar: [],
    signals: [],
    sources: [],
    peopleIds: [],
    tags: [],
  };
}

describe("jobseeker state", () => {
  const ledgerline = company("ledgerline", "verified", 90, [ROLE]);
  const quarry = company("quarry", "signal", 40, []);

  it("names the role for a verified opening", () => {
    expect(hiringLabel(ledgerline)).toBe("Hiring for Senior Backend Engineer");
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
