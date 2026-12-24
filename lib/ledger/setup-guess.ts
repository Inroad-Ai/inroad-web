import { INFO } from "./data";
import type { PipelineKey } from "./types";

const RULES: [PipelineKey, RegExp][] = [
  ["job", /job|role\b|intern|hiring me|career|resume/],
  ["meet", /meet|introduc|talk to|mentor|network/],
  ["find", /customer|sell|client|buyer|\.(com|example|io|app|ai|co|org|net|dev)\b|my product/],
  ["map", /market|industry|growing|trend|explore|which part|health tech/],
];

/** Which pipeline the words are about. Null when we cannot tell. */
export function guessPipeline(text: string): PipelineKey | null {
  const words = text.toLowerCase();
  return RULES.find(([, rule]) => rule.test(words))?.[0] ?? null;
}

export interface Wish {
  pipeline: PipelineKey;
  words: string;
}

const strip = (words: string) =>
  words
    .trim()
    .replace(/^(and|or|also|plus|then)\s+/i, "")
    .replace(/[.,;]+$/, "");

/** Two different requests in one line, for example customers and also a job. */
export function twoWishes(text: string): [Wish, Wish] | null {
  const parts = text.split(/,?\s+(?:or|and also|as well as|and)\s+|[,;]\s+/i).map(strip);
  const wishes: Wish[] = [];
  for (const words of parts) {
    const pipeline = guessPipeline(words);
    if (pipeline && pipeline !== "map" && !wishes.some((wish) => wish.pipeline === pipeline))
      wishes.push({ pipeline, words });
  }
  const [first, second] = wishes;
  return first && second ? [first, second] : null;
}

/** Paid work for a freelancer is not a job, so we say how we read it. */
export const isPaidWork = (text: string) =>
  /\b(clients?|gigs?|commissions?)\b/i.test(text) && !/customer/i.test(text);

const LINK = /(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(\/\S*)?/i;

export function findLink(text: string): string {
  const match = LINK.exec(text.replace(/\S+@\S+/g, ""));
  return match?.[1]?.toLowerCase().replace(/^www\./, "") ?? "";
}

function distance(one: string, two: string): number {
  let row = Array.from({ length: two.length + 1 }, (_, index) => index);
  for (let i = 1; i <= one.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= two.length; j += 1) {
      const swap = (row[j - 1] ?? 0) + (one[i - 1] === two[j - 1] ? 0 : 1);
      next.push(Math.min(swap, (row[j] ?? 0) + 1, (next[j - 1] ?? 0) + 1));
    }
    row = next;
  }
  return row[two.length] ?? 0;
}

/** The site the person most likely meant, when the link has a small typo. */
export function meantSite(link: string, known: string[]): string {
  if (!link || known.includes(link)) return "";
  return known.find((site) => site && distance(link, site) <= 2) ?? "";
}

export type Gate = "" | "nosite" | "blocked";
const CLOSED: Record<PipelineKey, RegExp> = {
  find: /(linkedin|facebook|instagram|tiktok)\.com/i,
  job: /linkedin\.com/i,
  meet: /(linkedin|facebook|instagram|x)\.com/i,
  map: /(statista|gartner|ft|wsj)\.com/i,
};

/** What stops us before we can start: a page we cannot open, or nothing to read. */
export function gateFor(pipeline: PipelineKey, text: string, hasFile: boolean): Gate {
  if (hasFile) return "";
  if (CLOSED[pipeline].test(text)) return "blocked";
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (pipeline === "find") return findLink(text) || /fernlight/i.test(text) ? "" : "nosite";
  if (pipeline === "meet") return /\b(i am|i'm|i’m|as an?|my)\b/i.test(text) ? "" : "nosite";
  return words < (pipeline === "job" ? 4 : 3) ? "nosite" : "";
}

const significant = (text: string) => new Set(text.toLowerCase().match(/[a-z]{5,}/g) ?? []);

/** True when the words are close enough to our example that the example results answer them. */
export function fitsExample(pipeline: PipelineKey, text: string): boolean {
  if (/fernlight/i.test(text)) return true;
  if (!text.trim()) return true;
  if (pipeline === "find") return findLink(text) === "";
  const example = significant(INFO[pipeline].example);
  return [...significant(text)].filter((word) => example.has(word)).length >= 2;
}

export type Problem = "vague" | "both" | "badlink" | "";

export function problemWith(text: string, picked: PipelineKey | null, known: string[]): Problem {
  const pipeline = picked ?? guessPipeline(text);
  if (!picked && twoWishes(text)) return "both";
  if (!pipeline || (!picked && text.trim().length < 9 && !text.includes("."))) return "vague";
  return pipeline === "find" && meantSite(findLink(text), known) ? "badlink" : "";
}
