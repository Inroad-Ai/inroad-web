/** The three website rings that come from fetching the site. */

import type { SiteCheck } from "./reports-api";

export interface Stat {
  label: string;
  value: string;
  /** How much of the ring is filled, 0 to 1. A full ring is green. */
  share: number;
  /** What did not pass, in words. */
  problems: string[];
}

const LABELS = ["Opens in", "Safe", "AI assistants can read"] as const;

const all = (value: string): Stat[] =>
  LABELS.map((label) => ({ label, value, share: 0, problems: [] }));

/** Full under one second, empty at six. */
const speedShare = (seconds: number) => Math.min(1, Math.max(0.05, 1 - (seconds - 1) / 5));

export function siteStats(check: SiteCheck | null, failed: boolean): Stat[] {
  if (!check) return all(failed ? "Could not check" : "Checking");
  if (check.status === "no_site") return all("Add your website");
  if (check.status === "unreachable") return all("Your site did not open");
  const safety = check.safety ?? [];
  const pages = check.pages ?? [];
  const passed = safety.filter((item) => item.passed).length;
  const readable = pages.filter((page) => page.readable).length;
  const seconds = check.seconds ?? 0;
  return [
    {
      label: LABELS[0],
      value: `${seconds} ${seconds === 1 ? "second" : "seconds"}`,
      share: speedShare(seconds),
      problems: [],
    },
    {
      label: LABELS[1],
      value:
        passed === safety.length
          ? `All ${safety.length} checks pass`
          : `${passed} of ${safety.length} checks pass`,
      share: safety.length ? passed / safety.length : 0,
      problems: safety.filter((item) => !item.passed).map((item) => `Not done: ${item.label}`),
    },
    {
      label: LABELS[2],
      value: `${readable} of ${pages.length} ${pages.length === 1 ? "page" : "pages"}`,
      share: pages.length ? readable / pages.length : 0,
      problems: pages
        .filter((page) => !page.readable)
        .map((page) => `${page.problem}: ${page.url}`),
    },
  ];
}
