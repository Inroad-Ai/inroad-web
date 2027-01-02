export const SETTINGS_TABS = [
  { id: "you", label: "You" },
  { id: "billing", label: "Billing" },
  { id: "when", label: "When we work" },
  { id: "sending", label: "Sending" },
  { id: "pipelines", label: "Pipelines" },
  { id: "connections", label: "Connections" },
  { id: "data", label: "Your data" },
] as const;

/** Technical choices most people never need: a quiet link under the tabs. */
export const ADVANCED_TAB = { id: "ai", label: "Advanced" } as const;

export type SettingsTabId = (typeof SETTINGS_TABS)[number]["id"] | typeof ADVANCED_TAB.id;

/** Old in-page anchors still land on the right tab, so links from other screens keep working. */
const HASH_TO_TAB: Record<string, SettingsTabId> = {
  general: "you",
  account: "you",
  usage: "you",
  billing: "billing",
  appearance: "you",
  when: "when",
  "search-times": "when",
  routine: "when",
  notifications: "when",
  alerts: "when",
  "daily-review": "when",
  outreach: "sending",
  sending: "sending",
  cadence: "sending",
  "sending-log": "sending",
  waiting: "sending",
  ai: "ai",
  advanced: "ai",
  goals: "pipelines",
  pipelines: "pipelines",
  connections: "connections",
  data: "data",
  "your-data": "data",
};

export function tabForHash(hash: string): SettingsTabId {
  const key = hash.replace(/^#/, "");
  return Object.hasOwn(HASH_TO_TAB, key) ? HASH_TO_TAB[key] : "you";
}
