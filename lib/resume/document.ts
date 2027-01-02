import type { Profile } from "@/lib/api-client/client";

export interface ResumeEntry {
  title: string;
  place: string;
  dates: string;
  /** One line is a paragraph; more than one is a list of bullets. */
  lines: string[];
}
export interface ResumeSection {
  title: string;
  lines: string[];
  entries: ResumeEntry[];
}
export interface ResumeDocument {
  name: string;
  contact: string[];
  sections: ResumeSection[];
}

/** One accepted change: a line of the resume, and what replaces it. */
export interface ResumeEdit {
  where: string;
  before: string;
  after: string;
}

export type ResumeSource = Pick<
  Profile,
  | "first_name"
  | "last_name"
  | "email"
  | "phone"
  | "location"
  | "linkedin_url"
  | "github_url"
  | "portfolio_url"
  | "summary"
  | "skills"
  | "work_history"
  | "education"
  | "projects"
  | "certificates"
  | "languages"
>;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function month(value: string): string {
  const [, year, number] = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(value.trim()) ?? [];
  const name = MONTHS[Number(number) - 1];
  return name ? `${name} ${year}` : value.trim();
}

/** A start with no end is still going on, as the profile form says. */
function dates(start?: string | null, end?: string | null): string {
  if (!start) return end ? month(end) : "";
  return `${month(start)} - ${end ? month(end) : "Present"}`;
}

const filled = (parts: (string | null | undefined)[]): string[] =>
  parts.map((part) => part?.trim() ?? "").filter(Boolean);

const toLines = (text?: string | null): string[] =>
  filled((text ?? "").split(/\n|[•●▪]/)).map((line) => line.replace(/^[-*–]\s+/, ""));

const shortUrl = (url?: string | null) =>
  url?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** The line may be wrapped differently on the resume, so any spacing matches. */
function pattern(before: string): RegExp {
  const words = before.trim().split(/\s+/);
  return new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+"));
}

interface Editable {
  name: string;
  text: string;
  write: (text: string) => void;
}

/** A copy of the resume with the accepted changes in it, and those that found no line. */
export function applyEdits(source: ResumeSource, edits: ResumeEdit[], addedSkills: string[]) {
  const resume = structuredClone(source);
  const missed: ResumeEdit[] = [];
  const fields = (): Editable[] => [
    { name: "summary", text: resume.summary ?? "", write: (t) => (resume.summary = t) },
    ...(resume.work_history ?? []).map((w) => ({
      name: w.company ?? "",
      text: w.description ?? "",
      write: (t: string) => (w.description = t),
    })),
    ...(resume.projects ?? []).map((p) => ({
      name: p.name ?? "",
      text: p.description ?? "",
      write: (t: string) => (p.description = t),
    })),
  ];
  for (const edit of edits) {
    const line = pattern(edit.before);
    const found = edit.before.trim() ? fields().filter((f) => line.test(f.text)) : [];
    const where = edit.where.toLowerCase();
    // The same words can be under two employers: the one the change names is meant.
    const field =
      found.find((f) => f.name && where.includes(f.name.trim().toLowerCase())) ?? found[0];
    if (field) field.write(field.text.replace(line, () => edit.after));
    else missed.push(edit);
  }
  const known = new Set((resume.skills ?? []).map((s) => s.toLowerCase()));
  const extra = addedSkills.filter((s) => s.trim() && !known.has(s.trim().toLowerCase()));
  resume.skills = [...(resume.skills ?? []), ...extra];
  return { resume, missed };
}

export function resumeDocument(source: ResumeSource): ResumeDocument {
  const entry = (
    title: (string | null | undefined)[],
    place: string | null | undefined,
    when: string,
    text?: string | null,
  ): ResumeEntry => {
    const named = filled(title).join(", ");
    const at = place?.trim() ?? "";
    return { title: named || at, place: named ? at : "", dates: when, lines: toLines(text) };
  };
  const sections: ResumeSection[] = [
    { title: "Summary", lines: filled([source.summary]), entries: [] },
    { title: "Skills", lines: filled([filled(source.skills ?? []).join(", ")]), entries: [] },
    {
      title: "Experience",
      lines: [],
      entries: (source.work_history ?? []).map((w) =>
        entry([w.title], w.company, dates(w.start_date, w.end_date), w.description),
      ),
    },
    {
      title: "Projects",
      lines: [],
      entries: (source.projects ?? []).map((p) =>
        entry([p.name], shortUrl(p.live_url || p.url), "", p.description),
      ),
    },
    {
      title: "Education",
      lines: [],
      entries: (source.education ?? []).map((e) =>
        entry([e.degree, e.field], e.institution, dates(e.start_date, e.end_date)),
      ),
    },
    {
      title: "Certificates",
      lines: [],
      entries: (source.certificates ?? []).map((c) =>
        entry([c.name], c.issuer, c.date ? month(c.date) : ""),
      ),
    },
    {
      title: "Languages",
      lines: filled([
        (source.languages ?? [])
          .filter((l) => l.language)
          .map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))
          .join(", "),
      ]),
      entries: [],
    },
  ];
  return {
    name: filled([source.first_name, source.last_name]).join(" "),
    contact: filled([
      source.email,
      source.phone,
      source.location,
      shortUrl(source.linkedin_url),
      shortUrl(source.github_url),
      shortUrl(source.portfolio_url),
    ]),
    sections: sections
      .map((s) => ({ ...s, entries: s.entries.filter((e) => e.title || e.lines.length) }))
      .filter((s) => s.lines.length || s.entries.length),
  };
}
