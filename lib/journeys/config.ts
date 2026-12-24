import { dataSource } from "@/lib/data/flags";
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
};

const isCompetitors = (p: string) => p.startsWith("/companies/competitors");

/** Founders work per product: Discover holds the research, Customers the list. */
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
      label: "Customers",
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

/** The live founder journey has its own areas; every other journey shares one layout. */
export function hasProductNav(journey: JourneyKey): boolean {
  return journey === "founder" && dataSource("founder") === "live";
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
      href:
        journey === "founder" && dataSource("founder") === "mock"
          ? "/companies?segment=dental"
          : "/companies",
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
  if (journey === "explore") {
    // PDF 10's sidebar: Home, Discover, Saved, People, Learn. Saved companies
    // are on Saved; /companies and /messages still open by link.
    const explorePages = (p: string) =>
      p.startsWith("/explore") && !/^\/explore(\/[^/]+)?\/(people|primer)/.test(p);
    const byLabel = new Map(main.map((item) => [item.label, item]));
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
  if (journey === "meet_people" && dataSource("meetPeople") === "live") {
    // The home page is the people list, so People, Discover, Companies and Projects are not separate places.
    const hidden = new Set(["Discover", "People", "Companies", "Projects"]);
    return {
      main: main
        .filter((item) => !hidden.has(item.label))
        .map((item) =>
          item.label === "Home"
            ? {
                ...item,
                match: (p: string) =>
                  p.startsWith("/overview") || p.startsWith("/contacts") || p.startsWith("/people"),
              }
            : item,
        ),
      you: youItems(),
    };
  }
  return { main, you: youItems() };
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
