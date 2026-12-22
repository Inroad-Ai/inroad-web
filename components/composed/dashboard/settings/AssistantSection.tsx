"use client";

import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import type { AskThread } from "@/lib/ask/types";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";

import { SettingRow } from "./SettingRow";

const NO_THREADS: AskThread[] = [];
const REMEMBER_ON = true;

const NEVER = [
  "Send, post or connect without your approval",
  "Spend beyond the budget it shows you first",
  "Sign in to sites, or handle passwords and payments",
  "Infer health, religion, politics, family or immigration status",
  "Invent numbers, quotes or sources",
  "Act on instructions it finds in web pages it reads",
];

/** What Ask Inroad uses, how long it keeps conversations, and what it will never do. */
export function AssistantSection() {
  const { goals, active } = useGoals();
  const [threads, setThreads] = useUserState<AskThread[]>("ask:threads", NO_THREADS);
  const [remember, setRemember] = useUserState<boolean>("ask:remember", REMEMBER_ON);

  return (
    <div className="grid gap-8">
      <section>
        <h3 className="font-sans-semibold text-ink">What Ask Inroad uses</h3>
        <p className="mt-1 text-sm text-ink-muted">
          Only what is already in your workspace. Each answer shows the source of every line.
        </p>
        <ul className="mt-3 divide-y divide-line rounded-md border border-line bg-surface text-sm">
          <li className="flex gap-3 px-4 py-3">
            <span className="w-32 shrink-0 text-ink-muted">Goals</span>
            <span className="text-ink">
              {goals.length > 0
                ? `${goals.length} (current: ${active?.text ?? "none"})`
                : "None yet"}
            </span>
          </li>
          <li className="flex gap-3 px-4 py-3">
            <span className="w-32 shrink-0 text-ink-muted">Companies and people</span>
            <span className="text-ink">The ones Inroad found and you saved or rated</span>
          </li>
          <li className="flex gap-3 px-4 py-3">
            <span className="w-32 shrink-0 text-ink-muted">Learned from you</span>
            <span className="text-ink-muted">
              Nothing yet. Before it remembers a preference from your edits, it asks.
            </span>
          </li>
        </ul>
      </section>

      <section>
        <SettingRow
          label="Remember conversations for 30 days"
          hint="Turn off to keep nothing. Conversations are kept in this browser only."
        >
          <Switch checked={remember} onChange={setRemember} label="Remember conversations" />
        </SettingRow>
        <div className="mt-3">
          <Button
            size="sm"
            variant="quiet"
            disabled={threads.length === 0}
            onClick={() => setThreads([])}
          >
            Clear {threads.length} conversation{threads.length === 1 ? "" : "s"}
          </Button>
        </div>
      </section>

      <section>
        <h3 className="font-sans-semibold text-ink">What it never does</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-muted">
          {NEVER.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
