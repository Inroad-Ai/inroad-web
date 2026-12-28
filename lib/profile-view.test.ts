import { describe, expect, it } from "vitest";

import { profileView, shownTab } from "./profile-view";

const ids = (journey: string | undefined, arc = false) =>
  profileView(journey, arc).tabs.map((tab) => tab.id);

describe("profileView", () => {
  it("gives a job search every section and asks it for search preferences", () => {
    expect(ids("job_seeker")).toEqual(["story", "projects", "search", "documents"]);
    expect(profileView("job_seeker", false)).toMatchObject({
      needsSearch: true,
      showCareerArc: true,
    });
  });

  it("asks a founder for neither a resume-first profile nor job preferences", () => {
    expect(ids("founder")).toEqual(["story", "projects", "documents"]);
    expect(profileView("founder", false)).toMatchObject({
      needsSearch: false,
      showCareerArc: false,
      showProductLink: true,
      resumeLabel: "Resume or LinkedIn PDF",
    });
  });

  it("keeps a career arc someone already wrote, whatever pipeline is open", () => {
    expect(profileView("explore", true).showCareerArc).toBe(true);
  });

  it("shows everything, and requires nothing extra, with no pipeline", () => {
    expect(ids(undefined)).toContain("search");
    expect(profileView(undefined, false).needsSearch).toBe(false);
  });

  it("falls back to the first tab for a link to a hidden one", () => {
    expect(shownTab(profileView("founder", false), "search")).toBe("story");
    expect(shownTab(profileView("founder", false), "projects")).toBe("projects");
  });
});
