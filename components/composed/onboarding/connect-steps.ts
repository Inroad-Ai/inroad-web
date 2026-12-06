import type { ConnectionProvider } from "@/lib/api-client/client";

import type { ConnectStepId } from "./onboarding-steps";

export interface ConnectStepContent {
  title: string;
  /** What connecting this does for the user. */
  why: string;
  /** What happens without it, and where to set it up later. */
  later: string;
  providers: readonly ConnectionProvider[];
}

export const CONNECT_STEPS: Record<ConnectStepId, ConnectStepContent> = {
  gmail: {
    title: "Connect Gmail",
    why:
      "Your outreach goes out from your own inbox, so replies come straight back to you. " +
      "Inroad only creates drafts and sends the messages you approve. It cannot read your mail.",
    later:
      "You'll need this before sending your first message. Skip for now and connect it " +
      "any time from Integrations in the sidebar.",
    providers: ["gmail"],
  },
  contactData: {
    title: "Find verified emails",
    why:
      "When research finds the right person at a company, Apollo, Hunter or Prospeo looks up " +
      "their work email so your message reaches them. Connect any of them. Hunter's free " +
      "plan covers 50 lookups a month.",
    later:
      "Everything else works without one, you'd just find emails yourself. Connect one any " +
      "time from Integrations in the sidebar.",
    providers: ["apollo", "hunter", "prospeo"],
  },
};

export function connectStepFor(provider: string | null): ConnectStepId | null {
  const entry = Object.entries(CONNECT_STEPS).find(([, step]) =>
    step.providers.some((candidate) => candidate === provider),
  );
  return entry ? (entry[0] as ConnectStepId) : null;
}
