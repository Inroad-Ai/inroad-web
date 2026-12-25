import { z } from "zod";

import { createStore } from "./create-store";

const SITE = "fernlight.example";

export interface SiteFix {
  id: string;
  title: string;
  where: string;
  why: string;
  /** The words to put on the website. */
  text: string;
  from?: string;
  button: string;
  pin: number;
}

export const SITE_FIXES: SiteFix[] = [
  {
    id: "customer",
    title: "Name one customer",
    where: "First thing buyers look for",
    why: "Buyers scroll here to see who else uses it. Today it is empty.",
    text: "“You had read our refund page. Nobody else did.”",
    from: "Nora Fields, Saltbox Retail",
    button: "Ask Nora first",
    pin: 1,
  },
  {
    id: "who",
    title: "Say who it is for",
    where: "In the first line",
    why: "The first line says what it does, not who needs it.",
    text: "For support teams whose AI agent answers customers. See every step it took.",
    button: "Copy this line",
    pin: 2,
  },
  {
    id: "price",
    title: "Show a price for a team",
    where: "On the pricing page",
    why: "People ask what 90 support people cost. Three did this month.",
    text: "You pay for each AI agent, not for each person.",
    button: "Copy this line",
    pin: 3,
  },
  {
    id: "assistants",
    title: "Let AI assistants read it",
    where: "A small file on your site",
    why: "ChatGPT and Claude cannot read your pricing page.",
    text: "One file fixes it. We wrote it for you.",
    button: "Get the file",
    pin: 4,
  },
];

/** The same four things for a website that is not our example, without words we did not read. */
export const OWN_FIXES: SiteFix[] = [
  {
    id: "customer",
    title: "Name one customer",
    where: "First thing buyers look for",
    why: "Buyers look for somebody like them. One real sentence is enough.",
    text: "What one customer said, in their own words, with their name.",
    button: "Copy this line",
    pin: 1,
  },
  {
    id: "who",
    title: "Say who it is for",
    where: "In the first line",
    why: "A buyer should see in one line that it is for them.",
    text: "For people who need this. Here is what you get.",
    button: "Copy this line",
    pin: 2,
  },
  {
    id: "price",
    title: "Show a price",
    where: "On the pricing page",
    why: "People leave when they have to ask what it costs.",
    text: "You pay this much for each month. You can stop any time.",
    button: "Copy this line",
    pin: 3,
  },
];

export const SITE_PAGES = [
  "home",
  "product",
  "pricing",
  "integrations",
  "help",
  "privacy",
  "about",
  "contact",
];

const siteSchema = z.object({
  /** Fixes the person says are live on their website. */
  done: z.array(z.string()),
  readAt: z.string(),
  gone: z.boolean(),
  /** The address the person typed. Empty until they change it. */
  address: z.string().optional(),
});
export type SiteWork = z.infer<typeof siteSchema>;

export const siteStore = createStore<SiteWork>(
  { done: [], readAt: "today at 08:10", gone: false },
  { key: "own-site", schema: siteSchema },
);

export const siteAddress = (site: SiteWork) => site.address ?? SITE;

/** "https://www.shop.example/home" becomes "shop.example". Returns null when it is no address. */
export function readAddress(typed: string): string | null {
  const host = typed
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#].*$/, "");
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(host) ? host : null;
}

export interface SiteStat {
  name: string;
  value: string;
  share: number;
}

export function siteStats(done: string[]): SiteStat[] {
  const answers = done.includes("customer") ? 4 : 3;
  const pages = done.includes("assistants") ? 8 : 6;
  return [
    {
      name: "Clear to a buyer",
      value: answers === 4 ? "All 4 answers found" : "3 of 4 answers found",
      share: answers / 4,
    },
    { name: "Opens in", value: "1.2 seconds", share: 0.92 },
    { name: "Safe", value: "All 6 checks pass", share: 1 },
    {
      name: "AI assistants can read",
      value: pages === 8 ? "All 8 pages" : "6 of 8 pages",
      share: pages / 8,
    },
  ];
}

export const ASSISTANT_FILE = `# Fernlight

> Fernlight shows every step your AI support agent took, so you can see where an answer went wrong.

For support teams whose AI agent answers customers.

## Pricing
From $49 a month for each AI agent. You do not pay for each person. You can stop every month.

## Works with
Zendesk and Intercom. One login, about a day to set up.

## Data
Kept in the EU for 30 days.
`;

/** A note the person can hand to whoever looks after the website. */
export function helperNote(fix: SiteFix, address: string): string {
  const what =
    fix.id === "assistants" ? `Add a file named llms.txt with:\n\n${ASSISTANT_FILE}` : fix.text;
  return [
    `One small change for ${address}: ${fix.title.toLowerCase()}.`,
    `Where: ${fix.where.toLowerCase()}.`,
    `Why: ${fix.why}`,
    "",
    what,
    fix.from ?? "",
  ]
    .join("\n")
    .trim();
}
