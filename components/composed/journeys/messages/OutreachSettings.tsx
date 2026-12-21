"use client";

import { useState } from "react";

import { Switch } from "@/components/ui/Switch";
import { useOutreachSettings } from "@/lib/workspace/messages";

import { NeverContact } from "./NeverContact";

/** The Settings outreach section. Every change is saved as it is made. */
export function OutreachSettings() {
  const [s, setS] = useOutreachSettings();
  const [saved, setSaved] = useState(false);

  const change = (next: typeof s) => {
    setS(next);
    setSaved(true);
  };

  return (
    <section aria-labelledby="outreach-heading" className="space-y-5">
      <div>
        <h2 id="outreach-heading" className="font-serif text-xl text-ink">
          Outreach
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          When follow-ups stop and who is never written to. Changes save as you make them.
        </p>
      </div>

      <ul className="divide-y divide-line rounded-md border border-line">
        <li className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="text-sm text-ink">
            Approve every message
            <span className="block text-xs text-ink-muted">
              Always on. Nothing sends without you.
            </span>
          </span>
          <Switch checked disabled label="Approve every message" onChange={() => undefined} />
        </li>
        <li className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="text-sm text-ink">
            Stop on reply
            <span className="block text-xs text-ink-muted">
              Always on. A reply ends follow-ups.
            </span>
          </span>
          <Switch checked disabled label="Stop on reply" onChange={() => undefined} />
        </li>
      </ul>

      <NeverContact
        unsaved={s.neverContact}
        onForget={(name) =>
          change({ ...s, neverContact: s.neverContact.filter((x) => x !== name) })
        }
      />

      {saved ? (
        <p role="status" className="text-sm text-success">
          Saved.
        </p>
      ) : null}
    </section>
  );
}
