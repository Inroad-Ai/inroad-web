"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { lookupProblem, NO_EMAIL_FOUND, type LookupProblem } from "@/lib/outreach/lookup-problem";
import { linkedInSearch } from "@/lib/outreach/reachable";

import { LookupNote } from "./LookupNote";

/** In place of "Write" when there is no address or profile to write to: says so
 * and offers to find one. */
export function NoWayYet({
  name,
  company,
  look,
}: {
  name: string;
  company?: string | null;
  /** Looks an address up with the person's own finder; false when it has none. */
  look: () => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<LookupProblem | null>(null);

  async function find() {
    setBusy(true);
    setProblem(null);
    try {
      if (!(await look())) setProblem(NO_EMAIL_FOUND);
    } catch (caught) {
      setProblem(lookupProblem(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
      <span>No email or profile yet</span>
      <Button size="xs" variant="quiet" loading={busy} onClick={() => void find()}>
        Find their email
      </Button>
      <TextLink href={linkedInSearch(name, company)} external>
        Search LinkedIn
      </TextLink>
      {problem ? (
        <LookupNote problem={problem} name={name} company={company} search={false} />
      ) : null}
    </span>
  );
}
