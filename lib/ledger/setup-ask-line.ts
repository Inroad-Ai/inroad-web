const upper = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
const close = (text: string) => text.trim().replace(/[.?,\s]+$/, "");

/** Speaks to the reader: “their talk” becomes “your talk”. */
export const toYou = (text: string) =>
  text
    .replace(/\b(?:they|he|she) (?:are|is)\b/gi, "you are")
    .replace(/\b(?:they|he|she) (?:has)\b/gi, "you have")
    .replace(/\b(?:they|he|she)\b/gi, "you")
    .replace(/\b(?:their|his|her)\b/gi, "your")
    .replace(/\b(?:them|him)\b/gi, "you");

const DAYS =
  /\b(?:(?:next|this)\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\btomorrow\b|\b(?:next|this) week\b/gi;
const TIME =
  /\b(?:at \d{1,2}(?::\d{2})?(?:\s?[ap]m)?|in the (?:morning|afternoon|evening)|after lunch)\b/i;

function whenIn(text: string): string {
  const days = (text.match(DAYS) ?? []).map((day) =>
    day.toLowerCase().replace(/\b[mtwfs][a-z]*day\b/, upper),
  );
  const on = /day$/.test(days[0] ?? "") && !/^(next|this)/.test(days[0] ?? "") ? "on " : "";
  const day = days.length ? ` ${on}${days.join(" or ")}` : "";
  const time = TIME.exec(text)?.[0];
  return `${day}${time ? ` ${time.toLowerCase()}` : ""}`;
}

function lengthIn(text: string): string {
  if (/\bhalf (?:an |a )?hour\b/i.test(text)) return "a half hour ";
  const minutes = /\b(\d+|ten|fifteen|twenty|thirty)[\s-]*min(?:ute)?s?\b/i.exec(text)?.[1];
  if (minutes) return `${/^(8|11|18|80)/.test(minutes) ? "an" : "a"} ${minutes} minute `;
  return /\b(quick|short)\b/i.test(text) ? "a short " : "a ";
}

/** Turns “ask for a 15 minute call on Thursday” into the question itself. Empty when it is no ask. */
export function askLine(wish: string): string {
  const text = close(wish);
  if (/^(?:say|tell|mention|write|add that)\b/i.test(text)) return "";
  const wants =
    /\b(?:ask|request|suggest|propose|invite|offer|schedule|book|set up|want|would like|add)\b/i;
  const kind = /\b(video call|phone call|call|chat|meeting|coffee|demo|talk)\b(?! about)/i.exec(
    text,
  );
  const question =
    /^ask\s+(?:them |him |her )?(?:if|whether|what|how|when|why|who|which|where|about)\b/i.test(
      text,
    );
  if (!question && kind?.[1] && (wants.test(text) || kind.index < 12)) {
    const when = whenIn(text);
    const thing = kind[1].toLowerCase();
    if (thing === "coffee") return `Could we meet for coffee${when}?`;
    if (thing === "demo") return `Could I give you ${lengthIn(text)}demo${when}?`;
    return `Could we have ${lengthIn(text)}${thing}${when}?`;
  }
  const asked = /^ask\s+(?:them |him |her )?(.+)/i.exec(text)?.[1];
  if (!asked) return "";
  if (/\bmeet\b/i.test(asked)) return `Could we meet${whenIn(asked)}?`;
  const rest = /^(if|whether|about|for|to)\s+(.+)/i.exec(asked);
  const [, word = "", tail = ""] = rest ?? [];
  const about = toYou(tail);
  if (/^about$/i.test(word)) return `Could you tell me about ${about}?`;
  if (/^for$/i.test(word)) return `Could I ask for ${about}?`;
  if (/^to$/i.test(word)) return `Could you ${about}?`;
  if (word) {
    const [, verb = "", more = ""] =
      /^you (are|can|could|would|will|did|were|should)\b\s*(.*)/i.exec(about) ?? [];
    if (verb) return `${upper(verb)} you ${more}?`;
    return /^they\b/i.test(tail) ? `Do ${about}?` : `I would like to know if ${about}.`;
  }
  return /^(what|how|when|why|who|which|where)\b/i.test(asked)
    ? `I would like to ask ${toYou(asked)}.`
    : "";
}
