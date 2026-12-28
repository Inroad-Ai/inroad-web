/** One profile for every pipeline; what it asks for depends on the pipeline open. */

export type ProfileTab = "story" | "projects" | "search" | "documents";

export interface ProfileView {
  tabs: { id: ProfileTab; label: string }[];
  /** Only a job search needs target roles and a work preference. */
  needsSearch: boolean;
  /** The career arc is for job applications; one that exists stays editable. */
  showCareerArc: boolean;
  /** A founder's product and buyers live on their own page. */
  showProductLink: boolean;
  resumeLabel: string;
}

const STORY = { id: "story", label: "Story and experience" } as const;
const PROJECTS = { id: "projects", label: "Projects" } as const;
const SEARCH = { id: "search", label: "Search preferences" } as const;

export function profileView(journey: string | undefined, hasCareerArc: boolean): ProfileView {
  const jobs = journey === undefined || journey === "job_seeker";
  return {
    tabs: jobs
      ? [STORY, PROJECTS, SEARCH, { id: "documents", label: "Documents" }]
      : [STORY, PROJECTS, { id: "documents", label: "Import" }],
    needsSearch: journey === "job_seeker",
    showCareerArc: jobs || hasCareerArc,
    showProductLink: journey === "founder",
    resumeLabel: jobs ? "Resume" : "Resume or LinkedIn PDF",
  };
}

/** A link can point at a tab this pipeline does not show. */
export function shownTab(view: ProfileView, wanted: ProfileTab): ProfileTab {
  return view.tabs.some((tab) => tab.id === wanted) ? wanted : "story";
}
