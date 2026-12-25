import type { PipelineKey } from "./types";

/** The facts a person really typed, by their place in the list of facts. */
export type Said = Partial<Record<number, string>>;

const PLACES = [
  "Pakistan",
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Multan",
  "Faisalabad",
  "Sialkot",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "India",
  "Delhi",
  "Mumbai",
  "Bangalore",
  "Bangladesh",
  "Dhaka",
  "Sri Lanka",
  "Nepal",
  "Gulf",
  "Dubai",
  "Abu Dhabi",
  "UAE",
  "Qatar",
  "Doha",
  "Saudi Arabia",
  "Riyadh",
  "Kuwait",
  "Oman",
  "Bahrain",
  "Turkey",
  "Istanbul",
  "Egypt",
  "Cairo",
  "Africa",
  "Nigeria",
  "Lagos",
  "Kenya",
  "Nairobi",
  "Ghana",
  "Accra",
  "South Africa",
  "Europe",
  "UK",
  "England",
  "London",
  "Manchester",
  "Ireland",
  "Germany",
  "Berlin",
  "France",
  "Paris",
  "Spain",
  "Portugal",
  "Lisbon",
  "Italy",
  "Netherlands",
  "Amsterdam",
  "US",
  "USA",
  "America",
  "New York",
  "San Francisco",
  "Austin",
  "Texas",
  "California",
  "Canada",
  "Toronto",
  "Brazil",
  "Japan",
  "Tokyo",
  "China",
  "Singapore",
  "Malaysia",
  "Indonesia",
  "Asia",
  "Australia",
  "Sydney",
];
/** Short names that are also plain words need their capitals. */
const NEEDS_CAPITALS = /^(US|UK|UAE|USA)$/;

const tidy = (text: string) =>
  text
    .replace(/\s+/g, " ")
    .replace(/^[\s,.;:]+|[\s,.;:?]+$/g, "")
    .trim();
const upper = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
const clean = (text: string | undefined) => {
  const words = tidy(text ?? "");
  return words ? upper(words) : undefined;
};

/** The places a person named, in the order they wrote them. */
export function placesIn(text: string): string[] {
  return PLACES.map((name) => ({
    name,
    at: text.search(new RegExp(`\\b${name}\\b`, NEEDS_CAPITALS.test(name) ? "" : "i")),
  }))
    .filter(({ at }) => at >= 0)
    .sort((one, two) => one.at - two.at)
    .map(({ name }) => name);
}

const LINKS = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/gi;
const sentences = (text: string) =>
  text
    .replace(LINKS, " ")
    .split(/[.?;\n]+/)
    .map(tidy)
    .filter(Boolean);

const whereOf = (text: string) => placesIn(text).join(" or ") || undefined;

const GOAL =
  /\b(customers?|clients?|buyers?)\b|^(please |help |find |get |show |i want|i need|i am looking|looking for)/i;
const SELLS =
  /\b(?:i|we)(?: am| are|'m|’m|'re|’re)?\s+(?:also\s+)?(?:sell|selling|make|making|build|building|built|offer|offering|created|run|running)\s+(.+)/i;

function saidFind(text: string): Said {
  const parts = sentences(text);
  const about = parts.filter((part) => !GOAL.test(part) || SELLS.test(part));
  const line = about.map((part) => SELLS.exec(part)?.[1] ?? part).join(". ");
  const goal = /\b(?:customers?|clients?|buyers?)\s+for\s+(?:my|our|a|an|the)?\s*(.+)/i;
  const product = line || parts.map((part) => goal.exec(part)?.[1] ?? "").find(Boolean) || "";
  const selling = /\bsell(?:ing)?\s+(.+?)\s+to\s+(.+)/i.exec(text.replace(LINKS, " "));
  const made = /^(.+?)\s+for\s+((?!free\b|my\b|our\b).+)/i.exec(line);
  const buyers = selling?.[2]?.split(/[.?;\n]/)[0] ?? made?.[2];
  const sold = selling?.[1] ?? (made ? made[1] : product);
  return { 0: clean(sold), 1: clean(buyers), 4: whereOf(text) };
}

const WORK = /\b(jobs?|intern(?:ship)?s?|roles?|positions?|work|career)\b/i;
function saidJob(text: string): Said {
  const parts = sentences(text).flatMap((part) => part.split(/,\s*/));
  const short = (part: string) =>
    part.split(/\s+/).length <= 7 && !/^(?:i am|i'm|my)\b/i.test(part);
  const chunk = parts.find((part) => WORK.test(part)) ?? parts.slice(0, 1).find(short);
  const role = chunk
    ?.replace(/^.*?\b(?:want|need|looking for|find(?: me)?|get me|search for|would like)\s+/i, "")
    .replace(/^(?:to (?:find|get)\s+)?(?:an?|the|my first|some|me an?)\s+/i, "")
    .replace(/\s+(?:in|near|around|at)\s+(?!(?:an?|the)\b).*$/i, "");
  const bare = !role || /^(jobs?|work|roles?|positions?|remote(ly)?)$/i.test(tidy(role));
  const remote = /\bremote(ly)?\b/i.test(text) ? ["Remote"] : [];
  return {
    0: bare ? undefined : clean(role),
    1: [...remote, ...placesIn(text)].join(" or ") || undefined,
  };
}

const I_AM =
  /\bi(?: am|'m|’m)\s+((?!looking|trying|interested).+?)(?=\s+(?:and|who|looking)\b|,|$)/i;
const REASON = /\b(to (?:learn|find|get|start|help|ask|understand|hear|share)\b.*|because .*)$/i;
function saidMeet(text: string): Said {
  const parts = sentences(text);
  const wish = parts
    .map(
      (part) => /\b(?:meet|talk to|speak to|introduced? (?:me )?to|know)\s+(.+)/i.exec(part)?.[1],
    )
    .find(Boolean);
  const job = parts.map((part) => I_AM.exec(part)?.[1]).find(Boolean);
  const plain = parts.find((part) => part.split(" ").length <= 4 && !/\b(meet|want)\b/i.test(part));
  return {
    0: clean(wish?.replace(REASON, "")),
    1: clean(job ?? plain),
    2: clean(REASON.exec(wish ?? "")?.[1]),
    3: whereOf(wish ?? ""),
  };
}

function saidMap(text: string): Said {
  const asked = text
    .split(/(?<=[.?;\n])\s*/)
    .map(tidy)
    .find((part) => /^(which|what|how|where|who|why|is|are|do|does)\b/i.test(part));
  const industry =
    /\b(?:parts?|areas?|kinds?) of (?:the )?(.+?)(?:\s+(?:are|is|market|industry)\b|[?.,]|$)/i.exec(
      text,
    )?.[1] ??
    /\b(?:market|industry) (?:for|of) (.+?)(?:\s+(?:in|is|are)\b|[?.,]|$)/i.exec(text)?.[1] ??
    /\bgrowing in (?:the )?(.+?)(?:\s+(?:in|market|industry)\b|[?.,]|$)/i.exec(text)?.[1] ??
    /\b(?:the |explore |map )?([a-z]+(?: [a-z]+)?) (?:market|industry)\b/i.exec(text)?.[1] ??
    (tidy(text).split(" ").length <= 3 ? tidy(text) : undefined);
  const me = /\bi work (in .+?)(?=[.,;?]|$)/i.exec(text)?.[1] ?? I_AM.exec(text)?.[1];
  return {
    0: clean(industry?.replace(/^(the|explore|map)\s+/i, "")),
    1: clean(asked),
    2: clean(me),
    3: whereOf(text),
  };
}

const READ: Record<PipelineKey, (text: string) => Said> = {
  find: saidFind,
  job: saidJob,
  meet: saidMeet,
  map: saidMap,
};

const GREETING = /^\W*(hi|hello|hey|test|testing|help|salam)?\W*$/i;

/** What the person told us, in their own words. Nothing is filled in for them. */
export const saidFacts = (pipeline: PipelineKey, text: string): Said =>
  GREETING.test(text) ? {} : READ[pipeline](text);
