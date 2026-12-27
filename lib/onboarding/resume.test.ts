import { describe, expect, it } from "vitest";

import {
  EMPTY_RESUME,
  hasResume,
  linkAdditions,
  mergeSkills,
  resumeFromParse,
  resumeProfileFields,
  resumeReadLine,
  storyOf,
  yearsText,
} from "./resume";

describe("linkAdditions", () => {
  const found = { skills: ["Go", "go"], work_history: [{ company: "Paylane" }] };

  it("adds the page's description and a resume from the site when both are empty", () => {
    const added = linkAdditions(
      { about: " ", resume: null },
      { about: " I build APIs ", resume: found },
    );
    expect(added.about).toBe("I build APIs");
    expect(added.resume?.skills).toEqual(["Go"]);
    expect(added.resume?.work_history).toEqual([{ company: "Paylane" }]);
  });

  it("never replaces what the person wrote or a resume they added", () => {
    const own = { skills: ["Python"] };
    expect(
      linkAdditions({ about: "Designer", resume: own }, { about: "x", resume: found }),
    ).toEqual({});
  });

  it("ignores an empty resume from the site", () => {
    expect(linkAdditions({ about: "" }, { resume: EMPTY_RESUME })).toEqual({});
  });
});

describe("resumeFromParse", () => {
  it("keeps every list, without repeated skills, within the API's limits", () => {
    const parsed = {
      full_name: "Sam Rivera",
      skills: ["Python", "python ", "", "Go"],
      work_history: Array.from({ length: 40 }, (_, i) => ({ company: `Company ${i}` })),
    };
    const resume = resumeFromParse(parsed);
    expect(resume.skills).toEqual(["Python", "Go"]);
    expect(resume.work_history).toHaveLength(30);
    expect(resume.education).toEqual([]);
  });
});

describe("hasResume", () => {
  it("is false for null and for empty lists", () => {
    expect(hasResume(null)).toBe(false);
    expect(hasResume(EMPTY_RESUME)).toBe(false);
    expect(hasResume({ languages: [{ language: "Urdu" }] })).toBe(true);
  });
});

describe("resumeProfileFields", () => {
  it("merges resume skills with the ones read from the answers", () => {
    const fields = resumeProfileFields({ skills: ["Python", "Kafka"] }, ["kafka", "Redis"]);
    expect(fields.skills).toEqual(["Python", "Kafka", "Redis"]);
    expect(fields.work_history).toBeUndefined();
  });

  it("leaves out what is missing so a saved profile keeps it", () => {
    expect(resumeProfileFields(null, [])).toEqual({
      skills: undefined,
      work_history: undefined,
      education: undefined,
      projects: undefined,
      certificates: undefined,
      languages: undefined,
    });
    expect(resumeProfileFields(EMPTY_RESUME, ["Go"]).skills).toEqual(["Go"]);
  });

  it("sends the lists the resume has", () => {
    const work = [{ company: "Northwind Labs" }];
    expect(resumeProfileFields({ work_history: work }, []).work_history).toBe(work);
  });
});

describe("mergeSkills", () => {
  it("drops blanks and repeats", () => {
    expect(mergeSkills(["A", " a"], undefined, ["B", ""])).toEqual(["A", "B"]);
  });
});

describe("yearsText", () => {
  it("writes the years", () => {
    expect(yearsText("2019-02", "2022-06")).toBe("2019 to 2022");
    expect(yearsText("2022", null)).toBe("2022 to now");
    expect(yearsText("2022", "Present")).toBe("2022 to now");
    expect(yearsText("2020", "2020")).toBe("2020");
    expect(yearsText(null, "2020")).toBe("");
  });
});

describe("resumeReadLine", () => {
  it("counts what was read and names a few skills", () => {
    expect(
      resumeReadLine({
        skills: ["Python", "Kafka", "Redis", "Go", "Docker"],
        work_history: [{}, {}],
      }),
    ).toBe("2 jobs, 5 skills read: Python, Kafka, Redis and 2 more.");
    expect(resumeReadLine({ skills: ["Go"] })).toBe("1 skill read: Go.");
    expect(resumeReadLine({ education: [{ degree: "BS" }] })).toBe("Your resume is read.");
  });
});

describe("storyOf", () => {
  it("tells jobs oldest first, six skills, the first project and degree", () => {
    const story = storyOf({
      skills: ["Python", "PostgreSQL", "Kafka", "Redis", "FastAPI", "Docker", "Go"],
      work_history: [
        { title: "Backend Engineer", company: "Northwind Labs", start_date: "2022-01" },
        {
          title: "Software Engineer",
          company: "Harbor Health",
          start_date: "2019",
          end_date: "2022",
        },
      ],
      projects: [{ name: "" }, { description: "A queue for slow providers" }],
      education: [{ degree: "BS", field: "Computer Science", institution: "Example University" }],
    });
    expect(story.jobs).toEqual([
      { title: "Software Engineer", where: "Harbor Health, 2019 to 2022" },
      { title: "Backend Engineer", where: "Northwind Labs, 2022 to now" },
    ]);
    expect(story.skills).toHaveLength(6);
    expect(story.project).toBe("A queue for slow providers");
    expect(story.degree).toBe("BS in Computer Science");
    expect(story.counts).toBe("2 jobs, 7 skills");
  });

  it("copes with an almost empty resume", () => {
    const story = storyOf({ work_history: [{ company: "Example Co" }] });
    expect(story.jobs).toEqual([{ title: "Example Co", where: "" }]);
    expect(story.project).toBe("");
    expect(story.degree).toBe("");
    expect(story.counts).toBe("1 job, 0 skills");
  });
});
