"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import type { NotAFit } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { putCompanyBack } from "@/lib/data/not-a-fit";
import { reasonLabel } from "@/lib/founder/not-a-fit";

/** The companies the founder said are not a fit, each one a press from coming back. */
export function LeftOutByYou({ target, companies }: { target: ProductRef; companies: NotAFit[] }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  if (companies.length === 0) return null;

  async function putBack(name: string) {
    setBusy(name);
    setFailed(false);
    try {
      await putCompanyBack(target, name);
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-6 max-w-2xl">
      <Panel title="You said these are not a fit">
        <ul className="divide-y divide-line text-sm">
          {companies.map((company) => (
            <li key={company.name} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0 break-words text-ink">
                {company.name}
                <span className="ml-2 text-ink-muted">{reasonLabel(company.reason)}</span>
              </span>
              <Button
                size="xs"
                variant="quiet"
                loading={busy === company.name}
                onClick={() => void putBack(company.name)}
              >
                Put back
              </Button>
            </li>
          ))}
        </ul>
        {failed ? <Notice tone="error">Could not put it back. Try again.</Notice> : null}
      </Panel>
    </div>
  );
}
