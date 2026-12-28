import { describe, expect, it } from "vitest";

import { navFor } from "@/lib/journeys/config";
import type { OverviewStats } from "@/lib/types/pipeline";

import { emptyJobAreas } from "./empty-areas";

const stats = (total: number, contacted: number) =>
  ({
    total_companies: total,
    by_stage: { researched: total - contacted, contacted },
  }) as unknown as OverviewStats;

describe("emptyJobAreas", () => {
  it("shows each page once it has something in it", () => {
    expect(emptyJobAreas(null)).toEqual(["/applications", "/reports", "/skills"]);
    expect(emptyJobAreas(stats(0, 0))).toEqual(["/applications", "/reports", "/skills"]);
    expect(emptyJobAreas(stats(4, 0))).toEqual(["/applications", "/reports"]);
    expect(emptyJobAreas(stats(4, 1))).toEqual([]);
  });

  it("takes them out of the menu and nothing else", () => {
    const labels = (empty: string[]) =>
      navFor("job_seeker", empty).flatMap((group) => group.items.map((item) => item.label));
    const all = labels([]);
    const fresh = labels(emptyJobAreas(null));
    expect(all.filter((label) => !fresh.includes(label))).toEqual([
      "Applications",
      "What jobs ask for",
      "Reports",
    ]);
  });
});
