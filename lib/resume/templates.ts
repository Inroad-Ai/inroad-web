/** The layouts a resume can be downloaded in. All are one column of plain text
 * with standard headings, which applicant tracking systems can read. */
export interface ResumeTemplate {
  label: string;
  note: string;
  /** Must be on both Windows and Mac, as the file names it and does not carry it. */
  font: string;
  fallback: string;
  /** Points. */
  size: number;
  nameSize: number;
  headingSize: number;
  /** Space above a heading and above an entry, in points. */
  headingGap: number;
  entryGap: number;
  /** Page margin in inches. */
  margin: number;
  centered: boolean;
  ruled: boolean;
}

export const RESUME_TEMPLATES = {
  classic: {
    label: "Classic",
    note: "Centred name and ruled headings. Suits most roles.",
    font: "Times New Roman",
    fallback: "Times, serif",
    size: 11,
    nameSize: 18,
    headingSize: 12,
    headingGap: 12,
    entryGap: 6,
    margin: 0.8,
    centered: true,
    ruled: true,
  },
  compact: {
    label: "Compact",
    note: "Smaller text and tight spacing, to fit more on one page.",
    font: "Times New Roman",
    fallback: "Times, serif",
    size: 9.5,
    nameSize: 15,
    headingSize: 10,
    headingGap: 6,
    entryGap: 3,
    margin: 0.55,
    centered: true,
    ruled: true,
  },
  modern: {
    label: "Modern",
    note: "Left aligned in a clean sans font, with no lines.",
    font: "Arial",
    fallback: "Helvetica, sans-serif",
    size: 10,
    nameSize: 20,
    headingSize: 11,
    headingGap: 14,
    entryGap: 7,
    margin: 0.8,
    centered: false,
    ruled: false,
  },
} satisfies Record<string, ResumeTemplate>;

export type ResumeTemplateId = keyof typeof RESUME_TEMPLATES;
