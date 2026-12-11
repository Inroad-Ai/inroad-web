/** Invented people and companies. Every domain is .test. */

import type { JourneyId } from "@/lib/api-client/pending-paths";

export type Journey = JourneyId;

export interface PrefillRow {
  key:
    | "company"
    | "role"
    | "location"
    | "linkedin"
    | "github"
    | "website"
    | "youtube"
    | "x"
    | "threads";
  value: string | null;
  source: "public" | "connected" | "told" | "unknown";
}

export interface Prefill {
  name: string | null;
  city: string | null;
  rows: PrefillRow[];
}

export interface Persona {
  email: string;
  name: string;
  /** Returning users have a saved profile and goal. */
  returning: boolean;
  journey: Journey | null;
  goal: string | null;
  about: string;
  skills: string[];
  prefill: Prefill;
  /** Onboarding step already reached, for the "left halfway" user. */
  resumeStep?: number;
  helperOffer?: string;
}

function rows(company: string, role: string, location: string, handle: string): Prefill["rows"] {
  return [
    { key: "company", value: company, source: "public" },
    { key: "role", value: role, source: "public" },
    { key: "location", value: location, source: "public" },
    { key: "linkedin", value: `linkedin.com/in/${handle}`, source: "public" },
    { key: "github", value: null, source: "unknown" },
    { key: "website", value: null, source: "unknown" },
  ];
}

export const PERSONAS: Persona[] = [
  {
    email: "ayesha@greenlogistics.test",
    name: "Ayesha Rahman",
    returning: true,
    journey: "job_seeker",
    goal: "Find a senior backend role at a logistics or climate company in Europe.",
    about: "Backend engineer, eight years in logistics software, mostly Python and Postgres.",
    skills: ["Python", "PostgreSQL", "Kafka", "AWS", "Team lead"],
    prefill: {
      name: "Ayesha Rahman",
      city: "Lahore",
      rows: rows("Green Logistics", "Senior Backend Engineer", "Lahore, Pakistan", "ayesha-rahman"),
    },
  },
  {
    email: "bilal@slotwise.test",
    name: "Bilal Qureshi",
    returning: true,
    journey: "founder",
    goal: "Find dental clinics that need appointment reminders in Dubai and Karachi.",
    about: "Founder of Slotwise, appointment reminders over WhatsApp for small clinics.",
    skills: ["Product", "Sales", "WhatsApp API"],
    prefill: {
      name: "Bilal Qureshi",
      city: "Karachi",
      rows: rows("Slotwise", "Founder", "Karachi, Pakistan", "bilal-qureshi"),
    },
  },
  {
    email: "lena@example.test",
    name: "Lena Fischer",
    returning: true,
    journey: "explore",
    goal: null,
    about: "Data analyst curious about climate technology.",
    skills: ["SQL", "Data analysis"],
    prefill: {
      name: "Lena Fischer",
      city: "Berlin",
      rows: rows("Fischer Analytics", "Analyst", "Berlin, Germany", "lena-fischer"),
    },
  },
  {
    email: "sara@paktech.test",
    name: "Sara Malik",
    returning: true,
    journey: "meet_people",
    goal: "Meet a mentor in product management.",
    about: "Associate product manager at Paktech, two years in.",
    skills: ["Product", "Research", "SQL"],
    prefill: {
      name: "Sara Malik",
      city: "Islamabad",
      rows: rows("Paktech", "Associate Product Manager", "Islamabad, Pakistan", "sara-malik"),
    },
  },
  {
    email: "david@helper.test",
    name: "David Okafor",
    returning: true,
    journey: "meet_people",
    goal: "Help early product managers.",
    about: "Group product manager with ten years in marketplaces.",
    skills: ["Product", "Mentoring", "Marketplaces"],
    helperOffer: "Review a product case study and share how I would approach it.",
    prefill: {
      name: "David Okafor",
      city: "London",
      rows: rows("Helper Labs", "Group Product Manager", "London, UK", "david-okafor"),
    },
  },
  {
    email: "nothing@acme.test",
    name: "",
    returning: false,
    journey: null,
    goal: null,
    about: "",
    skills: [],
    prefill: { name: null, city: null, rows: [] },
  },
  {
    email: "wrong@acme.test",
    name: "Jordan Pierce",
    returning: false,
    journey: null,
    goal: null,
    about: "",
    skills: [],
    prefill: {
      name: "Jordan Pierce",
      city: "Austin",
      rows: rows("Pierce Roofing", "Roofing Estimator", "Austin, US", "jordan-pierce-roofing"),
    },
  },
  {
    email: "half@acme.test",
    name: "Hana Ito",
    returning: false,
    journey: null,
    goal: null,
    about: "",
    skills: [],
    resumeStep: 2,
    prefill: {
      name: "Hana Ito",
      city: "Osaka",
      rows: rows("Acme", "Design Lead", "Osaka, Japan", "hana-ito"),
    },
  },
];

const FREE_MAIL = new Set(["gmail.com", "outlook.com", "yahoo.com", "hotmail.com", "icloud.com"]);

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

/** Any address that is not a named persona: work domains get a full pre-fill, free mail a thin one. */
export function derivePrefill(email: string): Prefill {
  const [local, domain = ""] = email.toLowerCase().split("@");
  const name = titleCase(local.replace(/[._-]+/g, " ").trim()) || null;
  if (FREE_MAIL.has(domain)) {
    const handle = local.replace(/[._]+/g, "-");
    return {
      name,
      city: "Remote",
      rows: [
        { key: "company", value: null, source: "unknown" },
        { key: "role", value: "Software Engineer", source: "public" },
        { key: "location", value: "Remote", source: "public" },
        { key: "linkedin", value: `linkedin.com/in/${handle}`, source: "public" },
        { key: "github", value: `github.com/${handle}`, source: "public" },
        { key: "website", value: null, source: "unknown" },
      ],
    };
  }
  const company = titleCase(domain.split(".")[0]);
  return {
    name,
    city: "Berlin",
    rows: rows(company, "Operations Lead", "Berlin, Germany", local.replace(/[._]+/g, "-")),
  };
}

export function findPersona(email: string): Persona | undefined {
  return PERSONAS.find((p) => p.email === email.toLowerCase());
}

export function userIdFor(email: string): string {
  return `mock-${email.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

/** What each test email is for, shown on the entry screens and in the mock panel. */
export const TEST_NOTES: Record<string, string> = {
  "ayesha@greenlogistics.test":
    "Job seeker. Companies, fit scores, Stages, tailor, prep, messages.",
  "bilal@slotwise.test": "Founder. Product, dental customers, competitors, project.",
  "lena@example.test": "No goal yet. Explore, Saved, and Add your goal on Home.",
  "sara@paktech.test": "Meet people. Her introduction request waits for a match.",
  "david@helper.test": "Helper. Sees Sara's request after Match the helper request.",
  "nothing@acme.test": "Onboarding: no public information found.",
  "wrong@acme.test": "Onboarding: the found profile is the wrong person.",
  "half@acme.test": "Onboarding: left halfway, resumes at step 2.",
};

/** Any other address works too. These show different public-profile results. */
export const OTHER_EMAIL_NOTES = [
  ["you@gmail.com", "Any Gmail address: name, role, GitHub and LinkedIn found, company unknown."],
  ["you@yourcompany.com", "A work address: company and city found as well."],
] as const;
