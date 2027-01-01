import type { IndustryAsk } from "@/lib/data/explore";
import type { DataState } from "@/lib/data/types";

/** What to say about an industry that is asked for and not open yet: where it is, and what the
 * person can do now. */
export function askText(words: string, ask: DataState<IndustryAsk> | null): string {
  if (!ask || ask.status === "loading") return `Looking for ${words}.`;
  if (ask.status === "error") return `Could not check on ${words} just now. Reload to try again.`;
  const name = ask.data.name ?? words;
  switch (ask.data.state) {
    case "ready":
      return `Opening ${name}.`;
    case "building":
      return `We are preparing ${name}. It opens here on its own when it is ready.`;
    case "collecting":
      return `Still collecting ${name}: ${ask.data.companies ?? 0} companies confirmed so far. It opens at 5, and this updates by itself.`;
    case "user_limit":
      return `You have started 3 new industries, the most per person. Open one that is ready while you wait.`;
    case "daily_limit":
      return `Today's new industries are used up. Search for ${name} again tomorrow, or open one that is ready.`;
    case "unavailable":
    case "failed":
      return `${name} could not be built just now. It is tried again later. Open one that is ready while you wait.`;
    default:
      return `Try other words for ${words}, such as the product or the kind of company.`;
  }
}
