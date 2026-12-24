import type { Item, PipelineKey } from "./types";

type NewItem = Omit<Item, "index">;
export interface PoolEntry {
  item: NewItem;
  /** The choices in "Find more" this one answers to. */
  tags: string[];
  /** Found by the check button instead of a search. */
  byCheck?: boolean;
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const company = (
  name: string,
  sub: string,
  why: string,
  fit: string,
  person: string,
  emailState: string,
  checks: boolean[],
): NewItem => ({
  id: slug(name),
  name,
  sub,
  why,
  fit,
  person,
  emailState,
  stage: "New",
  newest: "Today",
  checks,
});

const job = (
  name: string,
  role: string,
  why: string,
  fit: string,
  person: string,
  skills: string,
  missing: string,
  closes: string,
  daysLeft: number,
): NewItem => ({
  id: slug(name),
  name,
  sub: role,
  role,
  why,
  fit,
  person,
  skills,
  missing,
  closes,
  daysLeft,
  stage: "New",
});

const person = (
  name: string,
  sub: string,
  why: string,
  fit: string,
  sure: string,
  way: string,
): NewItem => ({
  id: slug(name),
  name,
  sub,
  why,
  fit,
  sure,
  way,
  stage: "New",
  newest: "Today",
});

const market = (
  name: string,
  part: string,
  why: string,
  started: string,
  people: string,
  change: string,
): NewItem => ({
  id: slug(name),
  name,
  sub: part,
  fit: part,
  why,
  started,
  people,
  change,
  changedOn: "Today",
  watching: false,
});

const FIND: PoolEntry[] = [
  {
    byCheck: true,
    tags: [],
    item: company(
      "Elmwood Hotels",
      "Hotels, 780 people",
      "New chat for late arrivals",
      "Strong",
      "Marta Silva",
      "Verified",
      [true, true, true, true, false],
    ),
  },
  {
    tags: ["Harbor Health", "Hiring for AI checks", "UK"],
    item: company(
      "Ashford Clinics",
      "Clinics, 950 people",
      "Hiring someone to read AI answers",
      "Strong",
      "Isla Grant",
      "Verified",
      [true, true, true, true, true],
    ),
  },
  {
    tags: ["Saltbox Retail", "Customers complain", "Gulf"],
    item: company(
      "Palm Row Stores",
      "Shops, 1,400 people",
      "Customers complain about refund answers",
      "Good",
      "Omar Saleh",
      "Published",
      [true, true, false, true, true],
    ),
  },
  {
    tags: ["Any of my replies", "New head of support", "UK"],
    item: company(
      "Foxglove Bank",
      "Bank, 2,300 people",
      "New head of support since December",
      "Good",
      "Ruth Adler",
      "Verified",
      [true, true, true, false, true],
    ),
  },
  {
    tags: ["Harbor Health", "New head of support", "Gulf"],
    item: company(
      "Gulfview Medical",
      "Clinics, 1,700 people",
      "New head of patient support",
      "Strong",
      "Layla Haddad",
      "Published",
      [true, true, true, true, false],
    ),
  },
  {
    tags: ["Saltbox Retail", "Hiring for AI checks"],
    item: company(
      "Nettle and Co",
      "Shops, 540 people",
      "Hiring two people to check a chat agent",
      "Good",
      "Jude Ellis",
      "Verified",
      [true, false, true, true, true],
    ),
  },
  {
    tags: ["Any of my replies", "Customers complain"],
    item: company(
      "Harbourline Ferries",
      "Travel, 860 people",
      "Chat gave old ferry times",
      "Good",
      "Nils Aker",
      "Published",
      [true, true, true, false, true],
    ),
  },
];

const JOB: PoolEntry[] = [
  {
    byCheck: true,
    tags: [],
    item: job(
      "Maple Transit",
      "Product design intern",
      "Maps for bus riders, remote",
      "Fits all",
      "Carl Jensen",
      "3/3",
      "Nothing",
      "27 Jan",
      23,
    ),
  },
  {
    byCheck: true,
    tags: [],
    item: job(
      "Orchard Learning",
      "UX intern",
      "Tests with students every week",
      "Fits most",
      "Sana Iqbal",
      "3/4",
      "Motion design",
      "29 Jan",
      25,
    ),
  },
  {
    tags: ["Product design", "Remote", "Paid", "Open to students"],
    item: job(
      "Bluebird Banking",
      "Product design intern",
      "Remote, paid, open to students",
      "Fits all",
      "Hedda Lang",
      "3/3",
      "Nothing",
      "1 Feb",
      28,
    ),
  },
  {
    tags: ["User research", "Remote", "Open to students"],
    item: job(
      "Fieldnote Studio",
      "User research intern",
      "You ran two rounds of tests",
      "Fits most",
      "Tariq Aziz",
      "3/4",
      "Survey work",
      "24 Jan",
      20,
    ),
  },
  {
    tags: ["Brand design", "Lahore", "Paid", "Closing this month"],
    item: job(
      "Minar Coffee",
      "Brand intern",
      "In Lahore, paid, small team",
      "Fits some",
      "Zara Butt",
      "2/4",
      "Brand work",
      "21 Jan",
      17,
    ),
  },
  {
    tags: ["Product design", "Lahore", "Closing this month"],
    item: job(
      "Ravi Health",
      "Design intern",
      "Clinic booking, same as your project",
      "Fits all",
      "Bilal Khan",
      "4/4",
      "Nothing",
      "19 Jan",
      15,
    ),
  },
  {
    tags: ["User research", "I can move", "Paid"],
    item: job(
      "Dockside Labs",
      "UX research intern",
      "Pays for your move",
      "Fits most",
      "Ella Moss",
      "2/3",
      "Survey work",
      "30 Jan",
      26,
    ),
  },
];

const MEET: PoolEntry[] = [
  {
    byCheck: true,
    tags: [],
    item: person(
      "Hira Qamar",
      "Founder, Wellspring Water",
      "Also from Karachi, needs clean sensor data",
      "You can help",
      "Says so",
      "Email",
    ),
  },
  {
    tags: ["Founders", "A problem", "Europe"],
    item: person(
      "Elin Dahl",
      "Founder, Tidegrid",
      "Fixes gaps in sensor data",
      "Same problem",
      "Says so",
      "Email",
    ),
  },
  {
    tags: ["Founders", "A city", "Pakistan"],
    item: person(
      "Usman Tariq",
      "Founder, Solar Mohalla",
      "Also from Karachi",
      "Same city",
      "Says so",
      "LinkedIn",
    ),
  },
  {
    tags: ["Investors", "A problem", "Europe"],
    item: person(
      "Marit Voss",
      "Investor, Greenfield Fund",
      "Puts money into climate data",
      "Same topic",
      "Not known",
      "Contact form",
    ),
  },
  {
    tags: ["Data people", "A school", "Pakistan"],
    item: person(
      "Ayesha Rauf",
      "Data lead, Indus Air",
      "Went to your university",
      "Same school",
      "Says so",
      "Email",
    ),
  },
  {
    tags: ["Data people", "A problem", "Europe"],
    item: person(
      "Tomasz Nowak",
      "Data lead, Frostline",
      "Wrote about broken pipelines",
      "Same problem",
      "Says so",
      "Email",
    ),
  },
];

const MAP: PoolEntry[] = [
  {
    tags: ["Women's health", "New companies"],
    item: market(
      "Juniper Mother Care",
      "Women's health",
      "Midwives answer by video at night",
      "2025",
      "14",
      "First money in October",
    ),
  },
  {
    tags: ["Women's health", "Money raised", "Gulf"],
    item: market(
      "Noor Women Health",
      "Women's health",
      "Employers pay for the whole family",
      "2024",
      "38",
      "Raised in November",
    ),
  },
  {
    tags: ["Dental", "New companies"],
    item: market(
      "Toothline",
      "Dental",
      "A photo replaces the first visit",
      "2025",
      "9",
      "Not public",
    ),
  },
  {
    tags: ["Dental", "Open jobs", "Pakistan"],
    item: market(
      "Smile Lahore",
      "Dental",
      "One price for a year of visits",
      "2023",
      "31",
      "Not public",
    ),
  },
  {
    tags: ["Home tests", "Money raised"],
    item: market(
      "Kitchen Lab",
      "Home tests",
      "Results in the same hour",
      "2024",
      "52",
      "Raised in September",
    ),
  },
  {
    tags: ["Home tests", "Open jobs", "Pakistan"],
    item: market(
      "Ghar Test",
      "Home tests",
      "A rider brings the test and takes it back",
      "2025",
      "20",
      "First money in August",
    ),
  },
];

const POOL: Record<PipelineKey, PoolEntry[]> = { find: FIND, job: JOB, meet: MEET, map: MAP };

/** Items that fit the chosen words best and are not in the list yet. The place must match. */
export function searchPool(
  pipeline: PipelineKey,
  choices: string[],
  place: string,
  known: Item[],
): NewItem[] {
  const names = new Set(known.map((item) => item.name));
  return POOL[pipeline]
    .filter(
      ({ item, byCheck, tags }) =>
        !byCheck && !names.has(item.name) && (place === "Anywhere" || tags.includes(place)),
    )
    .map(({ item, tags }) => ({
      item,
      score: choices.filter((choice) => tags.includes(choice)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

export const checkFinds = (pipeline: PipelineKey, known: Item[]): NewItem[] =>
  POOL[pipeline]
    .filter(({ item, byCheck }) => byCheck && !known.some((entry) => entry.name === item.name))
    .map(({ item }) => item);
