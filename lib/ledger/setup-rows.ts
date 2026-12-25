import { INFO } from "./data";
import type { PipelineKey } from "./types";

/** Where each example result is, and the two things the change panel can filter on. */
interface RowTraits {
  city: string;
  region: string;
  first: string;
  /** The switches on the results page that this result falls under. */
  groups: number[];
}
const row = (city: string, region: string, first: string, ...groups: number[]): RowTraits => ({
  city,
  region,
  first,
  groups,
});

const BIG = "More than 500";
const MIDDLE = "50 to 500 people";
export const TRAITS: Record<PipelineKey, RowTraits[]> = {
  find: [
    row("Lahore", "Pakistan", BIG, 0),
    row("London", "US and UK", BIG, 0),
    row("Manchester", "US and UK", MIDDLE, 0),
    row("Doha", "Gulf", BIG, 0),
    row("Dubai", "Gulf", BIG, 0),
    row("Karachi", "Pakistan", BIG, 1),
    row("Austin", "US and UK", MIDDLE, 1),
    row("Abu Dhabi", "Gulf", BIG, 2),
  ],
  job: [
    row("Lahore", "Lahore", "Internship"),
    row("Berlin", "Remote", "Internship", 0),
    row("London", "Remote", "Internship", 0),
    row("Lisbon", "Remote", "Full time", 0),
    row("Dubai", "Remote", "Internship", 0),
    row("Lahore", "Lahore", "Part time", 1, 2),
    row("Rotterdam", "Remote", "Part time", 0, 1),
  ],
  meet: [
    row("Islamabad", "Pakistan", "Raised money", 0),
    row("Accra", "Africa", "Raised money", 0),
    row("Osaka", "Asia", "Just started", 0),
    row("Recife", "South America", "Just started", 0),
    row("Lisbon", "Europe", "Raised money", 0),
    row("Berlin", "Europe", "Large company", 0),
  ],
  map: [
    row("Lahore", "Pakistan", "Money raised", 0),
    row("Karachi", "Pakistan", "New companies", 0),
    row("Riyadh", "Gulf", "New companies", 0),
    row("London", "US and UK", "Money raised", 0),
    row("Dubai", "Gulf", "Open jobs", 0),
    row("Austin", "US and UK", "Open jobs", 0),
  ],
};

export const WHERE_FACT: Record<PipelineKey, number> = { find: 4, job: 1, meet: 3, map: 3 };

export const FILTERS: Record<
  PipelineKey,
  { title: string; first: string; firstChoices: string[]; second: string; places: string[] }
> = {
  find: {
    title: "Change who we look for",
    first: "Team size",
    firstChoices: ["Any size", "10 to 50 people", MIDDLE, BIG],
    second: "Where",
    places: ["Anywhere", "Pakistan", "Gulf", "US and UK"],
  },
  job: {
    title: "Change which jobs we look for",
    first: "Kind",
    firstChoices: ["Any kind", "Internship", "Part time", "Full time"],
    second: "How you work",
    places: ["Remote or Lahore", "Remote", "Lahore"],
  },
  meet: {
    title: "Change who we look for",
    first: "Their stage",
    firstChoices: ["Any stage", "Just started", "Raised money", "Large company"],
    second: "Where",
    places: ["Anywhere", "Pakistan", "Europe", "Africa"],
  },
  map: {
    title: "Change what we compare",
    first: "Known for",
    firstChoices: ["All of it", "New companies", "Money raised", "Open jobs"],
    second: "Where",
    places: ["Anywhere", "Pakistan", "Gulf", "US and UK"],
  },
};

const OTHER_NAMES: [RegExp, string][] = [
  [/\b(us|usa|uk|america|britain|england)\b/, "us and uk"],
  [/\b(uae|emirates|qatar|saudi)\b/, "gulf"],
];

/** Does this place fit what the person wrote after Where. */
function inPlace(traits: RowTraits, where: string): boolean {
  let words = where.toLowerCase();
  if (!words.trim() || /any|every|world|global/.test(words)) return true;
  for (const [pattern, name] of OTHER_NAMES) if (pattern.test(words)) words += ` ${name}`;
  return words.includes(traits.region.toLowerCase()) || words.includes(traits.city.toLowerCase());
}

const SMALL_WORDS = new Set([
  "only",
  "that",
  "with",
  "teams",
  "team",
  "companies",
  "people",
  "jobs",
  "from",
  "this",
  "them",
  "they",
  "have",
  "which",
  "those",
  "about",
  "want",
  "just",
  "please",
]);

export const keywords = (text: string) =>
  (text.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter(
    (word) =>
      !SMALL_WORDS.has(word) &&
      word !== "use" &&
      word !== "the" &&
      word !== "and" &&
      word !== "who",
  );

export interface RowChoice {
  where: string;
  first: string;
  words: string;
  /** Groups the person switched off. */
  off: number[];
  /** Rows kept by hand, and rows taken out by hand. */
  kept: number[];
  out: number[];
}

const wordMatches = (pipeline: PipelineKey, words: string): number[] => {
  const wanted = keywords(words);
  return INFO[pipeline].rows.flatMap((cells, index) => {
    const text = [...cells, TRAITS[pipeline][index]?.city ?? ""].join(" ").toLowerCase();
    return wanted.some((word) => text.includes(word)) ? [index] : [];
  });
};

/** True when the words say something none of the results mention. */
export const wordsUnknown = (pipeline: PipelineKey, words: string): boolean =>
  keywords(words).length > 0 && wordMatches(pipeline, words).length === 0;

/** The rows that fit, as places in the full list. */
export function fittingRows(pipeline: PipelineKey, choice: RowChoice): number[] {
  const any = FILTERS[pipeline].firstChoices[0];
  const byWords = wordMatches(pipeline, choice.words);
  return INFO[pipeline].rows.flatMap((_, index) => {
    const traits = TRAITS[pipeline][index];
    if (!traits || choice.out.includes(index)) return [];
    if (choice.kept.includes(index)) return [index];
    const fits =
      inPlace(traits, choice.where) &&
      (!choice.first || choice.first === any || choice.first === traits.first) &&
      (byWords.length === 0 || byWords.includes(index)) &&
      !choice.off.some((group) => traits.groups.includes(group));
    return fits ? [index] : [];
  });
}

/** Changes that would bring results back, each with what it really adds. */
export function helpfulChanges(pipeline: PipelineKey, choice: RowChoice) {
  const now = fittingRows(pipeline, choice).length;
  const places = [...new Set(TRAITS[pipeline].map((traits) => traits.region))];
  const options = places.map((place) => ({
    name: `Look in ${place === "Gulf" ? "the Gulf" : place} too`,
    where: `${choice.where} or ${place}`,
    relax: false,
  }));
  if (pipeline === "job")
    options.splice(0, options.length, {
      name: "Add remote jobs",
      where: `${choice.where} or Remote`,
      relax: false,
    });
  options.push({
    name: pipeline === "job" ? "Remote or Lahore" : "Look anywhere",
    where: pipeline === "job" ? "Remote or Lahore" : "Anywhere",
    relax: false,
  });
  options.push({
    name: "Drop every filter",
    where: pipeline === "job" ? "Remote or Lahore" : "Anywhere",
    relax: true,
  });
  const seen = new Set<number>();
  return options
    .map((option) => {
      const next = option.relax
        ? { ...choice, where: option.where, first: "", words: "", off: [] }
        : { ...choice, where: option.where };
      return { ...option, adds: fittingRows(pipeline, next).length - now };
    })
    .filter((option) => option.adds > 0 && !seen.has(option.adds) && Boolean(seen.add(option.adds)))
    .sort((one, two) => one.adds - two.adds)
    .slice(-3);
}

/** Who comes first for each reason to meet: to learn, to find work, to start something, to help. */
const BY_REASON = [
  [0, 1, 2, 3, 4, 5],
  [5, 0, 1, 4, 2, 3],
  [2, 3, 4, 1, 0, 5],
  [3, 2, 4, 1, 0, 5],
];

export function rankRows(
  pipeline: PipelineKey,
  rows: number[],
  words: string,
  why: number,
): number[] {
  const wanted = keywords(words);
  const hits = (index: number) => {
    const text = (INFO[pipeline].rows[index] ?? []).join(" ").toLowerCase();
    return wanted.filter((word) => text.includes(word)).length;
  };
  const reason = pipeline === "meet" ? (BY_REASON[why] ?? []) : [];
  const place = (index: number) => (reason.length ? reason.indexOf(index) : index);
  return [...rows].sort((one, two) => hits(two) - hits(one) || place(one) - place(two));
}
