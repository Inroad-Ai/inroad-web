export interface MarketPart {
  name: string;
  companies: number;
  growth: number;
  line: string;
  names: string[];
  /** Millions of dollars raised this year. */
  raised: number;
  jobs: number;
  trend: number[];
}

export const QUARTERS = ["January", "April", "July", "October", "Now"];

export const MARKET: MarketPart[] = [
  {
    name: "Remote monitoring",
    companies: 14,
    growth: 5,
    line: "Raised 4 times this year",
    names: ["Clearwell Clinics", "Pulsebridge", "Hearth Care", "Lumen Sleep", "Beacon Heart"],
    raised: 310,
    jobs: 62,
    trend: [4, 6, 7, 9, 14],
  },
  {
    name: "Clinic software",
    companies: 11,
    growth: 4,
    line: "Small teams start here",
    names: ["Saffron Health", "Quill Notes", "Northbay Records"],
    raised: 96,
    jobs: 41,
    trend: [3, 4, 6, 7, 11],
  },
  {
    name: "Mental health",
    companies: 8,
    growth: 1,
    line: "Employers pay",
    names: ["Stillwater Mind", "Kindred Line"],
    raised: 120,
    jobs: 28,
    trend: [4, 5, 7, 7, 8],
  },
  {
    name: "Pharmacy",
    companies: 5,
    growth: 1,
    line: "Only delivery grows",
    names: ["Copper Pharmacy", "Parcel Rx"],
    raised: 44,
    jobs: 12,
    trend: [3, 3, 4, 4, 5],
  },
  {
    name: "Insurance",
    companies: 3,
    growth: 0,
    line: "Nothing new since June",
    names: ["Fairline Cover", "Evergreen Plan"],
    raised: 0,
    jobs: 9,
    trend: [2, 3, 3, 3, 3],
  },
];

export const MARKET_SIZES = [
  { name: "New companies", tip: "Size shows how many new companies started this year" },
  { name: "Money raised", tip: "Size shows how much money they raised this year" },
  { name: "Open jobs", tip: "Size shows how many people they want to hire now" },
];

export function sizeOf(part: MarketPart, by: number): { value: number; text: string } {
  if (by === 1) return { value: part.raised, text: `$${part.raised}m raised` };
  if (by === 2) return { value: part.jobs, text: `${part.jobs} open jobs` };
  return { value: part.companies, text: `${part.companies} new companies` };
}

/** The biggest part fills the first column, the next two the second, the last two the third. */
export function layoutMarket(parts: MarketPart[], by: number) {
  const sorted = [...parts].sort((a, b) => sizeOf(b, by).value - sizeOf(a, by).value);
  return [sorted.slice(0, 1), sorted.slice(1, 3), sorted.slice(3)]
    .filter((column) => column.length)
    .map((column) => ({
      parts: column,
      size: column.reduce((sum, part) => sum + sizeOf(part, by).value, 0),
    }));
}

export const PER_PATIENT = [2, 2, 3, 5, 6, 9];
export const PER_PATIENT_MONTHS = [
  "August",
  "September",
  "October",
  "November",
  "December",
  "January",
];
