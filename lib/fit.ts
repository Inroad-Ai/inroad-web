export interface FitTag {
  label: string;
  tone: "green" | "blue" | "";
}

/** The tag for a 0-100 fit score, or null when the company was not scored. */
export function fitTag(score: number | null | undefined): FitTag | null {
  if (score === null || score === undefined) return null;
  if (score >= 75) return { label: "Strong fit", tone: "green" };
  if (score >= 55) return { label: "Good fit", tone: "blue" };
  return { label: "Worth exploring", tone: "" };
}

/** The research states the page shows for a company it started. */
export type ResearchProgress = "running" | "done" | "failed";

export function progressFromStatus(status: string | null): ResearchProgress {
  if (status === "complete") return "done";
  if (status === "failed") return "failed";
  return "running";
}
