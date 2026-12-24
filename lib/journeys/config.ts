import { FEATURES } from "@/lib/features";
import type { JourneyKey } from "@/lib/workspace/types";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  match: (path: string) => boolean;
  /** Shows a live count beside the label (PDF 10: Saved and People). */
  count?: "saved" | "follows";
}

export interface JourneyConfig {
  key: JourneyKey;
  label: string;
  discoverHref: string;
  peopleHref: string;
  homeTitle: string;
  homeSub: (goal: string) => string;
  /** Labels for the Companies and People areas. */
  companiesLabel: string;
  peopleLabel: string;
}

export const JOURNEY_CONFIG: Record<JourneyKey, JourneyConfig> = {
  job_seeker: {
    key: "job_seeker",
    label: "Find a job",
    discoverHref: "/research",
    peopleHref: "/contacts",
    homeTitle: "Three things for your goal",
    homeSub: (g) => g,
    companiesLabel: "Companies",
    peopleLabel: "People",
  },
  founder: {
    key: "founder",
    label: "Find customers",
    discoverHref: "/research?view=market",
    peopleHref: "/contacts?tab=founders",
    homeTitle: "Your customer discovery this week",
    homeSub: (g) => g,
    companiesLabel: "Companies",
    peopleLabel: "People",
  },
  explore: {
    key: "explore",
    label: "Explore",
    discoverHref: "/explore",
    peopleHref: "/explore/people",
    homeTitle: "What is new in your industries",
    homeSub: (g) => g,
    companiesLabel: "Companies",
    peopleLabel: "People",
  },
  meet_people: {
    key: "meet_people",
    label: "Meet people",
    discoverHref: "/contacts",
    peopleHref: "/contacts",
    homeTitle: "People worth meeting",
    homeSub: (g) => g,
    companiesLabel: "Companies",
    peopleLabel: "People",
  },
  general: {
    key: "general",
    label: "Something else",
    discoverHref: "/goal",
    peopleHref: "/goal",
    homeTitle: "What we are finding for you",
    homeSub: (g) => g,
    companiesLabel: "Companies",
    peopleLabel: "People",
  },
};

/** Competitors and investors live under /companies but belong to Discover. */
const isCompetitors = (p: string) =>
  p.startsWith("/companies/competitors") || p.startsWith("/companies/investors");

/** Founders work per product: Discover holds the research, Leads the list. */
function founderMain(): NavItem[] {
  return [
    { label: "Home", href: "/overview", icon: "home", match: (p) => p.startsWith("/overview") },
    {
      label: "Discover",
      href: "/research",
      icon: "compass",
      match: (p) => p.startsWith("/research") || isCompetitors(p),
    },
    {
      label: "Leads",
      href: "/companies",
      icon: "target",
      match: (p) => p.startsWith("/companies") && !isCompetitors(p),
    },
    {
      label: "People",
      href: "/contacts",
      icon: "users",
      match: (p) => p.startsWith("/contacts") || p.startsWith("/people"),
    },
    { label: "Messages", href: "/messages", icon: "mail", match: (p) => p.startsWith("/messages") },
    {
      label: "Your product",
      href: "/product",
      icon: "layers",
      match: (p) => p.startsWith("/product"),
    },
  ];
}

/** The founder journey has its own areas; every other journey shares one layout. */
export function hasProductNav(journey: JourneyKey): boolean {
  return journey === "founder";
}

/** The same areas in the same order for every journey. */
export function navFor(journey: JourneyKey): { main: NavItem[]; you: NavItem[] } {
  if (hasProductNav(journey)) return { main: founderMain(), you: youItems() };
  const cfg = JOURNEY_CONFIG[journey];
  const main: NavItem[] = [
    { label: "Home", href: "/overview", icon: "home", match: (p) => p.startsWith("/overview") },
    {
      label: "Discover",
      href: cfg.discoverHref,
      icon: "compass",
      match: (p) =>
        p.startsWith("/research") ||
        p.startsWith("/opportunities") ||
        p.startsWith("/explore") ||
        p.startsWith("/goal") ||
        p.startsWith("/saved") ||
        p.startsWith("/product"),
    },
    {
      label: "People",
      href: cfg.peopleHref,
      icon: "users",
      match: (p) => p.startsWith("/contacts") || p.startsWith("/people"),
    },
    {
      label: "Companies",
      href: "/companies",
      icon: "building",
      match: (p) => p.startsWith("/companies"),
    },
    { label: "Messages", href: "/messages", icon: "mail", match: (p) => p.startsWith("/messages") },
  ];
  if (FEATURES.projects) {
    main.push({
      label: "Projects",
      href: "/projects",
      icon: "kanban",
      match: (p) => p.startsWith("/projects"),
    });
  }
  // Areas that do not apply or are not open yet. Meet people: Home is what needs doing
  // now and People is everyone found. Explore: projects are for job searches.
  const hidden: Partial<Record<JourneyKey, string[]>> = {
    meet_people: ["Discover", "Companies", "Projects"],
    explore: ["Projects"],
    general: ["People", "Companies", "Projects"],
  };
  const visible = main.filter((item) => !hidden[journey]?.includes(item.label));
  if (journey === "explore") {
    // PDF 10's sidebar: Home, Discover, Saved, People, Learn. Saved companies
    // are on Saved; /companies and /messages still open by link. The industry map
    // (/explore/map) sits under Discover.
    const explorePages = (p: string) =>
      p.startsWith("/explore") && !/^\/explore(\/[^/]+)?\/(people|primer)/.test(p);
    const byLabel = new Map(visible.map((item) => [item.label, item]));
    const pick = (label: string) => byLabel.get(label);
    return {
      main: [
        pick("Home")!,
        { ...pick("Discover")!, match: explorePages },
        {
          label: "Saved",
          href: "/saved",
          icon: "star",
          match: (p) => p.startsWith("/saved"),
          count: "saved",
        },
        {
          label: "People",
          href: "/explore/people",
          icon: "users",
          match: (p) => /^\/explore(\/[^/]+)?\/people/.test(p) || p.startsWith("/people"),
          count: "follows",
        },
        {
          label: "Learn",
          href: "/explore/primer",
          icon: "book",
          match: (p) => /^\/explore(\/[^/]+)?\/primer/.test(p) || p.startsWith("/primer"),
        },
      ],
      you: youItems(),
    };
  }
  return { main: visible, you: youItems() };
}

function youItems(): NavItem[] {
  return [
    {
      label: "Profile",
      href: "/profile",
      icon: "user",
      match: (p) => p.startsWith("/profile") || p.startsWith("/coach"),
    },
    {
      label: "Settings",
      href: "/settings",
      icon: "sliders",
      match: (p) => p.startsWith("/settings") || p.startsWith("/integrations"),
    },
  ];
}
