/** The one step Home asks for before a first search can run. */

import type { FirstSearch } from "@/lib/data/founder";

import { missingWords } from "./product";

export interface HomeStep {
  title: string;
  why: string;
  href: string;
  cta: string;
  /** True when the step comes from reading the founder's site. */
  fromSite: boolean;
}

const see = { href: "/product", cta: "See product", fromSite: true };

export function homeStep(first: FirstSearch | null): HomeStep {
  switch (first?.phase) {
    case "reading":
      return {
        title: "Getting your first search ready",
        why: "It starts by itself in about a minute.",
        ...see,
      };
    case "starting":
      return {
        title: "Starting your first search",
        why: "Your product is filled in from your site.",
        ...see,
      };
    case "missing": {
      const missing = missingWords(first.errors);
      const one = missing.length === 1;
      return {
        title: `${one ? "One thing is" : `${missing.length} things are`} missing before we search`,
        why: `Your site did not give us ${missing.join(", ")}. Add ${one ? "it" : "them"} and we start.`,
        href: "/product",
        cta: one ? "Add it" : "Add them",
        fromSite: true,
      };
    }
    case "unread":
      return {
        title: "We could not read your site",
        why: first.error ?? "Answer a few short questions instead, and we start the search.",
        href: "/product",
        cta: "Answer them",
        fromSite: true,
      };
    default:
      return {
        title: "Describe your product",
        why: "Say what you sell and who could buy it. Every search uses it.",
        href: "/product",
        cta: "Open product",
        fromSite: false,
      };
  }
}
