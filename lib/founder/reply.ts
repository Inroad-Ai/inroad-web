import { ApiError } from "@/lib/api-client/client";
import type { FounderReply } from "@/lib/api-client/founder-replies";

/** The page's title: what they want once a reply is written, else what we know. */
export function replyTitle(first: string, headline: string | null, replied: boolean): string {
  if (headline) return `${first} ${headline}`;
  return replied ? `${first} answered` : `Answer from ${first}`;
}

export function replySubtitle(
  title: string | null | undefined,
  company: string,
  subject: string | null | undefined,
): string {
  const who = [title, company].filter(Boolean).join(", ");
  return subject ? `${who}. About "${subject}"` : who;
}

/** The written lines with their proof, or null once the founder changed the text:
 * an edited line can no longer be tied to a fact. */
export function proofLines(reply: FounderReply, text: string): FounderReply["lines"] | null {
  return reply.lines.length > 0 && text === reply.text ? reply.lines : null;
}

export function replyError(caught: unknown): string {
  if (caught instanceof ApiError && caught.status === 429) {
    return "You asked for many replies this hour. Try again in a while.";
  }
  return caught instanceof Error ? caught.message : "Something went wrong. Try again.";
}
