import { describe, expect, it } from "vitest";

import { isSearching, nobodyLine, searchingLine, wayHref } from "./people-search";

const run = { run_id: "r1", status: "running", stage: null, found: 0, ways: [], error: null };

describe("people search for a job", () => {
  it("says where it is while it runs", () => {
    expect(isSearching(run)).toBe(true);
    expect(isSearching(null)).toBe(false);
    expect(searchingLine(run)).toBe("Starting to look.");
    expect(searchingLine({ ...run, stage: "team_page" })).toBe("Reading their team page.");
  });

  it("does not call an unreadable page nobody", () => {
    expect(nobodyLine({ ...run, status: "completed" }, "Acme")).toBe(
      "Nobody at Acme who hires for this job is named on public pages.",
    );
    expect(nobodyLine({ ...run, status: "failed", error: "Could not read." }, "Acme")).toBe(
      "Could not read.",
    );
  });

  it("opens the general address as an email", () => {
    expect(wayHref({ kind: "email", label: "General address", value: "info@acme.org" })).toBe(
      "mailto:info@acme.org",
    );
    expect(wayHref({ kind: "careers", label: "Careers page", value: "https://a.org/jobs" })).toBe(
      "https://a.org/jobs",
    );
  });
});
