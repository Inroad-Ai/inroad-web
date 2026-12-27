"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { ApiError } from "@/lib/api-client/client";
import { linkedInSearch } from "@/lib/outreach/reachable";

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
  const [message, setMessage] = useState<string | null>(null);

  async function find() {
    setBusy(true);
    setMessage(null);
    try {
      if (!(await look())) setMessage("No email turned up for them.");
    } catch (caught) {
      setMessage(caught instanceof ApiError ? caught.message : "The lookup did not go through.");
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
      {message ? (
        <span role="status">
          {message}
          {/connect|provider/i.test(message) ? (
            <>
              {" "}
              <TextLink href="/integrations">Connect Hunter or Apollo</TextLink>
            </>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
