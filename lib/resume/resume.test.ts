import { describe, expect, it } from "vitest";

import { applyEdits, resumeDocument, type ResumeSource } from "./document";
import { resumePage } from "./page";
import { RESUME_TEMPLATES } from "./templates";
import { resumeWord } from "./word";

const SOURCE: ResumeSource = {
  first_name: "Ada",
  last_name: "Khan",
  email: "ada@example.com",
  phone: null,
  location: "Lahore",
  linkedin_url: "https://www.linkedin.com/in/ada/",
  github_url: null,
  portfolio_url: null,
  summary: "Backend engineer.",
  skills: ["Python", "C++ & <Go>"],
  work_history: [
    {
      company: "Globex",
      title: "Engineer",
      start_date: "2022-01",
      end_date: null,
      description: "• Rebuilt the\n  ingest pipeline.\n• Cut costs by 20%.",
    },
    { company: "Initech", title: "Developer", description: "Cut costs by 20%." },
  ],
  education: [{ institution: "LUMS", degree: "BSc", field: "Computer Science" }],
  projects: [],
  certificates: [],
  languages: [{ language: "Urdu", proficiency: "native" }],
};
const edit = (where: string, before: string, after: string) => ({ where, before, after });
const described = (r: ResumeSource) => r.work_history?.map((w) => w.description);

describe("applyEdits", () => {
  it("puts a change on its line however the resume wraps it, and leaves the original alone", () => {
    const { resume, missed } = applyEdits(
      SOURCE,
      [edit("Globex", "Rebuilt the ingest pipeline.", "Saved $1 and $& rebuilding ingest.")],
      [],
    );
    expect(described(resume)?.[0]).toContain("• Saved $1 and $& rebuilding ingest.\n•");
    expect(missed).toEqual([]);
    expect(described(SOURCE)?.[0]).toContain("Rebuilt the");
  });

  it("changes the line under the employer it names when two have the same words", () => {
    const { resume } = applyEdits(SOURCE, [edit("Initech", "Cut costs by 20%.", "Done.")], []);
    expect(described(resume)).toEqual([described(SOURCE)?.[0], "Done."]);
  });

  it("reports a change whose line is gone, and never adds its words", () => {
    const gone = edit("Globex", "Led 40 people.", "Led 40 engineers.");
    const { resume, missed } = applyEdits(SOURCE, [gone], []);
    expect(missed).toEqual([gone]);
    expect(resume).toEqual(SOURCE);
  });

  it("adds a skill once", () => {
    expect(applyEdits(SOURCE, [], ["C#", "python"]).resume.skills).toEqual([
      "Python",
      "C++ & <Go>",
      "C#",
    ]);
  });
});

describe("resumeDocument", () => {
  it("holds the whole resume and leaves out what is empty", () => {
    const made = resumeDocument(SOURCE);
    expect(made.name).toBe("Ada Khan");
    expect(made.contact).toEqual(["ada@example.com", "Lahore", "linkedin.com/in/ada"]);
    expect(made.sections.map((s) => s.title)).toEqual([
      "Summary",
      "Skills",
      "Experience",
      "Education",
      "Languages",
    ]);
    expect(made.sections[2]?.entries[0]).toMatchObject({
      title: "Engineer",
      place: "Globex",
      dates: "Jan 2022 - Present",
    });
    expect(made.sections[3]?.entries[0]?.title).toBe("BSc, Computer Science");
  });
});

describe.each(Object.entries(RESUME_TEMPLATES))("the %s files", (_, template) => {
  const made = resumeDocument(SOURCE);

  it("make a Word document with every part it names", () => {
    const bytes = resumeWord(made, template);
    const xml = new TextDecoder().decode(bytes);
    expect([...bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    const view = new DataView(bytes.buffer, bytes.length - 22);
    expect(view.getUint32(0, true)).toBe(0x06054b50);
    expect(view.getUint16(10, true)).toBe(6);
    expect(xml).toContain("C++ &amp; &lt;Go&gt;");
    expect(xml).toContain(template.font);
    for (const [, used] of xml.matchAll(/<w:pStyle w:val="(\w+)"/g)) {
      expect(xml).toContain(`w:styleId="${used}"`);
    }
  });

  it("make a page that keeps markup as text", () => {
    const page = resumePage(made, template, "Ada <b>");
    expect(page).toContain("C++ &amp; &lt;Go&gt;");
    expect(page).toContain("<title>Ada &lt;b&gt;</title>");
    expect(page).toContain("Jan 2022 - Present");
  });
});
