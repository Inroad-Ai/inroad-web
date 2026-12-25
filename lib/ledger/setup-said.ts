import { placesIn, withoutPlace } from "./setup-places";
import type { PipelineKey } from "./types";

/** The facts a person really typed, by their place in the list of facts. */
export type Said = Partial<Record<number, string>>;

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
  /\b(?:i(?: am|'m|’m)|as(?= an?\b))\s+((?!looking|trying|interested|hoping).+?)(?=\s+(?:and|who|looking|but)\b|,|$)/i;
const I_DO =
  /^i\s+((?:run|own|teach|study|work|make|build|sell|design|write)\b.+?)(?=\s+(?:and|but)\s+(?:i\b|want|would|need)|,|$)/i;
const VERBS =
  "learn|find out|ask|understand|hear|share|get|start|help|work|partner|build|sell|buy|hire|join|talk about|discuss|compare|see|know|invest|offer|swap|teach|thank|become|improve|grow";
const REASON = new RegExp(
  `\\b((?:so )?to (?:${VERBS})\\b.*|because .*|so (?:that )?i can .*|for (?:advice|help|feedback|work|a job|a chat|ideas)\\b.*)$`,
  "i",
);
/** The words before the people: “I would like to meet”. */
const LEAD = new RegExp(
  "^(?:please\\s+)?" +
    "(?:(?:i|we)(?:\\s+(?:really\\s+)?(?:want|need|hope|wish|would like|would love|am looking|am trying)|['’]d (?:like|love)|['’]m (?:looking|trying))\\s*|looking\\s+|help me\\s+|can you\\s+)?" +
    "(?:to\\s+|for\\s+)?" +
    "(?:(?:meet(?: with)?|find(?: me)?|talk (?:to|with)|speak (?:to|with)|chat with|connect (?:me )?(?:with|to)|(?:be |get )?introduced? (?:me )?to|get to know|get in touch with|reach|contact|learn from|know)\\s+)?" +
    "(?:to\\s+)?",
  "i",
);
const MEETS =
  /\b(?:meet|talk (?:to|with)|speak (?:to|with)|chat with|connect (?:me )?(?:with|to)|introduced? (?:me )?to|get to know|learn from(?! them)|know)\s+(.+)/i;
const ABOUT_ME =
  /^(?:i(?: am|'m|’m)\b(?! (?:looking|trying|hoping))|as an?\b|my\b|i (?:run|own|teach|study|work|make|build|sell|design|write|have)\b)/i;
const NOBODY =
  /^(?:people|someone|somebody|anyone|everyone|them|new people|some people|person|the|an?|meet|me)?$/i;

/** The start of a next wish after the people: “bakers, I want to learn”. */
const NEXT_WISH =
  /[,\s]+(?:(?:and|so|but|who|that|because)\s+)?(?:i|we)(?:['’]d\s+(?:like|love)|\s+(?:really\s+)?(?:want|need|hope|wish|would|plan|like|love))\b.*$/i;

/** “ask bakers how they started” names the people first and the reason after them. */
const ASKS =
  /\bask\s+(?!them\b|questions?\b|about\b)(.+?)\s+((?:how|about|why|what|for|if|where)\b.*)$/i;

interface Wish {
  who: string;
  why: string | undefined;
  met: boolean;
}
function saidMeet(text: string): Said {
  const parts = sentences(text);
  const wishes = parts.map((part): Wish => {
    const asks = ASKS.exec(part);
    if (asks?.[1] && !MEETS.test(part.slice(0, asks.index)))
      return { who: asks[1], why: `to ask ${asks[2]}`, met: true };
    const met = MEETS.exec(part)?.[1];
    const rest = met ?? (ABOUT_ME.test(part) ? "" : part.replace(LEAD, ""));
    const why = REASON.exec(rest)?.[1];
    const who = tidy(rest.replace(REASON, "").replace(NEXT_WISH, "")).replace(
      /[,\s]+(?:and|as|i am|i'm|i’m)(?:\s.*)?$/i,
      (tail) => (/\b(?:i am|i'm|i’m|as an?)\b/i.test(tail) ? "" : tail),
    );
    const learns = !why && /\blearn from\b/i.test(part) ? "to learn from them" : why;
    return { who: NOBODY.test(who) ? "" : who, why: learns, met: met !== undefined };
  });
  const alone = wishes.filter(({ who }) => who).length === 1;
  const wish = wishes.find(({ met, who }) => met && who) ?? wishes.find(({ who }) => who);
  const job = parts.map((part) => I_AM.exec(part)?.[1] ?? I_DO.exec(part)?.[1]).find(Boolean);
  const plain = alone
    ? undefined
    : parts.find(
        (part) => part.split(" ").length <= 4 && !ABOUT_ME.test(part) && !MEETS.test(part),
      );
  const why =
    wish?.why ??
    wishes.map((entry) => entry.why).find(Boolean) ??
    parts
      .map((part) =>
        /^(?:i (?:want|would like|hope)|i['’]d like|my goal is|because)\b/i.test(part)
          ? REASON.exec(part)?.[1]
          : undefined,
      )
      .find(Boolean);
  return {
    0: clean(withoutPlace(wish?.who ?? "")),
    1: clean(job ?? plain),
    2: clean(why?.replace(/^so to /i, "to ")),
    3:
      whereOf(wish?.who ?? "") ??
      whereOf(parts.filter((part) => /^(?:in|near|around|only|based)\b/i.test(part)).join(". ")),
  };
}

/** Which ready answer a reason stands for: to learn, to find work, to start something, to help. */
const REASONS = [
  /^to (?:learn|ask|understand|hear|know|find out|see)\b|\b(?:advice|feedback|help me|help us)\b/i,
  /\b(?:jobs?|work|hired?|internship|career|role)\b/i,
  /\b(?:start|partner|co-?founder|invest|build)\b/i,
  /\b(?:help|volunteer|offer|teach)\b/i,
];
/** The place of that ready answer, or -1 for a reason of their own. */
export const reasonIndex = (reason: string) => REASONS.findIndex((rule) => rule.test(reason));

const LOOKS =
  /^(?:please\s+)?(?:i (?:want|would like|need) to\s+)?(?:explore|map|understand|know|learn about|compare|look at|study|research|show me|tell me about)\s+/i;
/** The industry when the person only names it: “Coffee shops in Leeds”. */
function namedMarket(text: string): string | undefined {
  const part = sentences(text).find(
    (one) => !ABOUT_ME.test(one) && !/^i work\b/i.test(one) && !ASKED.test(one),
  );
  const words = tidy(
    (part ?? "")
      .replace(LOOKS, "")
      .replace(REASON, "")
      .replace(/,?\s+(?:in|near|around)\s+.*$/i, "")
      .replace(/,.*$/, ""),
  );
  return words && words.split(" ").length <= 6 ? words : undefined;
}

const ASKED =
  /^(?:(?:which|what|how|where|who|why|when|is|are|do|does|did)\b|(?:should|can|could|would|will)\b(?! you\b))/i;
function saidMap(text: string): Said {
  const parts = text.split(/(?<=[.?;\n])\s*/);
  /** A question can also come after the industry: “Bike rental, should I start it?” */
  const asked = [
    ...parts,
    ...parts.flatMap((part) => part.split(/,\s*(?:and\s+|but\s+)?/).slice(1)),
  ]
    .map(tidy)
    .find((part) => ASKED.test(part));
  const industry =
    /\b(?:parts?|areas?|kinds?) of (?:the )?(.+?)(?:\s+(?:are|is|market|industry)\b|[?.,]|$)/i.exec(
      text,
    )?.[1] ??
    /\b(?:market|industry) (?:for|of) (.+?)(?:\s+(?:in|is|are)\b|[?.,]|$)/i.exec(text)?.[1] ??
    /\bgrowing in (?:the )?(.+?)(?:\s+(?:in|market|industry)\b|[?.,]|$)/i.exec(text)?.[1] ??
    /\b(?:the |explore |map )?([a-z]+(?: [a-z]+)?) (?:market|industry)\b/i.exec(text)?.[1] ??
    namedMarket(text);
  const me =
    /\bi work (in .+?)(?=[.,;?]|$)/i.exec(text)?.[1] ??
    I_AM.exec(text)?.[1] ??
    sentences(text)
      .flatMap((part) => part.split(/,\s*/))
      .map((part) => I_DO.exec(part)?.[1])
      .find(Boolean);
  return {
    0: clean(industry?.replace(LOOKS, "").replace(/^(the|explore|map|understand)\s+/i, "")),
    1: asked && text.includes(`${asked}?`) ? `${clean(asked)}?` : clean(asked),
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
