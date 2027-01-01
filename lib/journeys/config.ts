import { FEATURES } from "@/lib/features";
import type { JourneyKey } from "@/lib/workspace/types";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  match: (path: string, query?: URLSearchParams) => boolean;
  action?: "ask";
  /** Shows a live count beside the label. */
  count?:
    | "saved"
    | "follows"
    | "meet-people"
    | "meet-messages"
    | "meet-board"
    | "founder-tasks"
    | "founder-notices"
    | "founder-companies"
    | "founder-emails"
    | "founder-deals";
  /** In the design, with nothing behind it yet: listed, not a link. */
  soon?: boolean;
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

export interface JourneyConfig {
  key: JourneyKey;
  label: string;
  icon: string;
  homeTitle: string;
  homeSub: (goal: string) => string;
}

const config = (
  key: JourneyKey,
  label: string,
  icon: string,
  homeTitle: string,
): JourneyConfig => ({ key, label, icon, homeTitle, homeSub: (goal) => goal });

export const JOURNEY_CONFIG: Record<JourneyKey, JourneyConfig> = {
  founder: config("founder", "Find customers", "building", "Your customer discovery this week"),
  job_seeker: config("job_seeker", "Find a job", "briefcase", "Three things for today"),
  meet_people: config("meet_people", "Meet people", "users", "People worth meeting"),
  explore: config("explore", "Explore the market", "compass", "What is new in your industries"),
  general: config("general", "Something else", "spark", "What we are finding for you"),
};

const under =
  (...prefixes: string[]) =>
  (path: string) =>
    prefixes.some((prefix) => path.startsWith(prefix));

const item = (
  label: string,
  href: string,
  icon: string,
  match: NavItem["match"] = under(href),
): NavItem => ({ label, href, icon, match });

/** Competitors and investors live under /companies but have their own menu entries. */
const isMarket = under("/companies/competitors", "/companies/investors");
const isIndustryPeople = (path: string) => /^\/explore(\/[^/]+)?\/people/.test(path);
const isPrimer = (path: string) => /^\/explore(\/[^/]+)?\/primer/.test(path);

const PIPELINE_ITEMS: Record<JourneyKey, NavItem[]> = {
  founder: [
    {
      ...item(
        "Companies",
        "/companies",
        "building",
        (p) => p.startsWith("/companies") && !isMarket(p),
      ),
      count: "founder-companies",
    },
    item("People", "/contacts", "users"),
    { ...item("Emails", "/messages", "mail"), count: "founder-emails" },
    { ...item("Deals", "/deals", "kanban"), count: "founder-deals" },
    item("Campaigns", "/campaigns", "flag"),
    item("Website report", "/product", "globe"),
    item("Competitors", "/companies/competitors", "target"),
    item("Investors", "/companies/investors", "dollar"),
  ],
  job_seeker: [
    item("Jobs", "/companies", "briefcase"),
    item("Notes", "/messages", "mail"),
    item("Applications", "/applications", "kanban", under("/applications")),
    item("Your resume", "/resume", "file"),
    item("What jobs ask for", "/skills", "trend"),
    item("People", "/contacts", "users"),
  ],
  meet_people: [
    {
      ...item("People", "/contacts", "users", under("/contacts", "/compare")),
      count: "meet-people",
    },
    { ...item("Messages", "/messages", "mail"), count: "meet-messages" },
    { ...item("Conversations", "/conversations", "kanban"), count: "meet-board" },
    item("How you are connected", "/connections", "flow"),
    item("Your introduction", "/introduction", "user"),
  ],
  explore: [
    item(
      "Discover",
      "/explore",
      "compass",
      (p) => under("/explore", "/research")(p) && !isIndustryPeople(p) && !isPrimer(p),
    ),
    { ...item("Saved", "/saved", "star"), count: "saved" },
    { ...item("People", "/explore/people", "users", isIndustryPeople), count: "follows" },
    item("Learn", "/explore/primer", "book", isPrimer),
    item("Messages", "/messages", "mail"),
  ],
  general: [item("Discover", "/goal", "compass"), item("Messages", "/messages", "mail")],
};

export const SETTINGS_ITEM: NavItem = item("Settings", "/settings", "sliders");

/** Goals whose people come from a people search, so their addresses are read from it. */
export function findsPeople(journey: JourneyKey | undefined): boolean {
  return journey === "meet_people" || journey === "general";
}

/** The founder journey works per product. */
export function hasProductNav(journey: JourneyKey): boolean {
  return journey === "founder";
}

/** Pages that stay out of the menu until they have something to show. */
export function navFor(journey: JourneyKey, empty: readonly string[] = []): NavGroup[] {
  return everyArea(journey).map((group) => ({
    ...group,
    items: group.items.filter((area) => !area.href || !empty.includes(area.href)),
  }));
}

function everyArea(journey: JourneyKey): NavGroup[] {
  const jobSeeker = journey === "job_seeker";
  const founder = journey === "founder";

  const top: NavItem[] = [item("Home", "/overview", "home", under("/overview", "/findings"))];
  if (FEATURES.askInroad) {
    top.push({ label: "Ask IntroLee", href: "", icon: "spark", match: () => false, action: "ask" });
  }
  if (founder) {
    top.push(
      { ...item("Tasks", "/tasks", "check"), count: "founder-tasks" },
      { ...item("Notifications", "/notifications", "bell"), count: "founder-notices" },
    );
  }
  if (jobSeeker) top.push(item("Notifications", "/notifications", "bell"));

  const work: NavItem[] = [item("Live work", "/live", "wave")];
  if (founder)
    work.push(item("History", "/history", "history"), item("Reports", "/reports", "pie"));
  if (jobSeeker) {
    if (FEATURES.projects) work.push(item("Projects", "/projects", "rocket"));
    work.push(item("Reports", "/reports", "pie"));
  }
  if (journey === "meet_people") work.push(item("Reports", "/reports", "pie"));

  const decide: NavItem[] = [];
  const chooseIcon = journey === "meet_people" ? "lines" : "filter";
  if (journey !== "general") decide.push(item("How we choose", "/rules", chooseIcon));
  if (founder || journey === "meet_people") decide.push(item("How we write", "/writing", "pen"));
  decide.push(item("What IntroLee knows", "/profile", "db"));
  decide.push(item("Connections", "/settings#connections", "link", under("/integrations")));

  return [
    { items: top },
    {
      title: journey === "general" ? "Your pipeline" : JOURNEY_CONFIG[journey].label,
      items: PIPELINE_ITEMS[journey],
    },
    { title: "What we do for you", items: work },
    { title: "You decide", items: decide },
  ];
}
