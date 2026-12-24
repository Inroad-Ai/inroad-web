import { DATA } from "./data";
import type { Item, PipelineKey } from "./types";

export type CheckAnswer = "yes" | "no" | "unknown";

/** Checks we could not answer from public pages, by company. Counted from 0. */
const UNKNOWN: Record<string, number[]> = {
  "Copperline Foods": [4],
  "Redwood Clinics": [1],
  "Brightwell Dental": [2],
  "Fairmont Foods": [1, 3],
  "Pinegrove Schools": [1, 4],
  "Oakfield Insurance": [1, 2],
};

export function checkAnswers(item: Item): { name: string; answer: CheckAnswer }[] {
  return (DATA.find.checks ?? []).map((name, index) => {
    const passed = item.checks?.[index];
    const open = passed === undefined || (UNKNOWN[item.name]?.includes(index) ?? false);
    return { name, answer: open ? "unknown" : passed ? "yes" : "no" };
  });
}

const PLACES: Record<string, string> = {
  "Daniel Osei": "Africa",
  "Amara Obi": "Africa",
  "Hana Yousaf": "Pakistan",
  "Usman Tariq": "Pakistan",
  "Ayesha Rauf": "Pakistan",
  "Hira Qamar": "Pakistan",
  "Mei Tanaka": "Asia",
  "Grace Lin": "Asia",
  "Leila Farouk": "Gulf",
  "Rafael Lima": "Americas",
  "Ines Calder": "Europe",
  "Jonas Weber": "Europe",
  "Peter Novak": "Europe",
  "Sofia Marin": "Europe",
  "Yusuf Demir": "Europe",
  "Elin Dahl": "Europe",
  "Marit Voss": "Europe",
  "Tomasz Nowak": "Europe",
};
const NOT_SAID = "Not said";
export const placeOf = (item: Item) => PLACES[item.name] ?? NOT_SAID;

const NO_PAY_NAMED = ["Pinegrove Schools", "Tidal Loop", "Willow Air"];
export const payOf = (item: Item) => (NO_PAY_NAMED.includes(item.name) ? NOT_SAID : "Paid");
export const jobPlace = (item: Item) => (/lahore/i.test(item.why) ? "In Lahore" : "Remote");

export const industryOf = (item: Item) => item.sub.split(",")[0] ?? NOT_SAID;
export function teamSize(item: Item): number {
  const text = item.people ?? item.sub.split(", ")[1] ?? "";
  return Number(text.replace(/[^0-9]/g, ""));
}

export const LIST_TIPS: Record<PipelineKey, string> = {
  find: "Companies that have a reason to buy now",
  job: "Jobs you have a real chance to get",
  meet: "People you share something with",
  map: "Companies that show where the market goes",
};
export const itemsWord = (pipeline: PipelineKey, count: number) => {
  const words: Record<PipelineKey, [string, string]> = {
    find: ["company", "companies"],
    job: ["job", "jobs"],
    meet: ["person", "people"],
    map: ["company", "companies"],
  };
  return words[pipeline][count === 1 ? 0 : 1];
};
