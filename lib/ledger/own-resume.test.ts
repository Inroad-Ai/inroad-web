import { describe, expect, it } from "vitest";

import { linesFor, moveLine, readResumeText, resumeStore, RESUME_JOBS } from "./own-resume";

const [quayside, juniper] = RESUME_JOBS;

describe("resume order", () => {
  it("puts the line that fits the job on top", () => {
    if (!quayside || !juniper) throw new Error("no jobs");
    const resume = resumeStore.getInitial();
    expect(linesFor(resume, quayside)[0]?.id).toBe("clinic");
    expect(linesFor(resume, juniper)[0]?.id).toBe("tests");
  });

  it("moves a line for one job only and never loses one", () => {
    if (!quayside || !juniper) throw new Error("no jobs");
    const moved = moveLine(resumeStore.getInitial(), juniper, "tests", 1);
    expect(linesFor(moved, juniper).map((line) => line.id)).toEqual([
      "clinic",
      "tests",
      "course",
      "reading",
    ]);
    expect(linesFor(moved, quayside)[0]?.id).toBe("clinic");
  });
});

describe("readResumeText", () => {
  it("reads titles, small lines and text", () => {
    const lines = readResumeText(
      "Library app\nSummer 2026\nDrew ten screens.\n\nShop\nSold bread.",
    );
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({ title: "Library app", sub: "Summer 2026" });
    expect(lines[1]).toMatchObject({ title: "Shop", sub: "", text: "Sold bread." });
  });
});
