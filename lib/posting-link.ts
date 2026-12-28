import { safeHref } from "./safe-href";

const HIMALAYAS = "https://himalayas.app/";
/** Places where people post that they are hiring: there is no form to apply on. */
const POSTS = /^https?:\/\/(news\.ycombinator\.com|(www\.)?reddit\.com|t\.me|bsky\.app)\//;

/** What the link to a job says. Himalayas' terms ask us to name it wherever we show its jobs. */
export function postingLinkText(url: string | null | undefined): string {
  return url?.startsWith(HIMALAYAS) ? "Open the posting on Himalayas" : "Open the posting";
}

export interface ApplyLink {
  href: string;
  label: string;
}

/** Where to apply for the matched job, or null when we hold no safe link to it. */
export function applyLink(url: string | null | undefined): ApplyLink | null {
  const href = safeHref(url);
  if (!href) return null;
  if (href.startsWith(HIMALAYAS)) return { href, label: "Apply on Himalayas" };
  return { href, label: POSTS.test(href) ? "See how to apply" : "Apply on their site" };
}
