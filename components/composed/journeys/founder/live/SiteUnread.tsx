import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { startReadMySite, type ProductRef } from "@/lib/data/founder";
import { siteName } from "@/lib/founder/product";

/** The founder's site did not open. Says so, and gives the three ways on. */
export function SiteUnread({
  target,
  website,
  onPage,
  onWords,
}: {
  target: ProductRef;
  website: string;
  onPage: () => void;
  onWords: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function tryAgain() {
    setBusy(true);
    setError(null);
    try {
      await startReadMySite(target, website);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That did not start. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="alert" className="space-y-3">
      <Panel title="We couldn't open your site">
        <p className="break-words text-sm text-ink-muted">
          {siteName(website)} did not open, or had too little text to read. Your search has not
          started yet.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" loading={busy} onClick={() => void tryAgain()}>
            Try again
          </Button>
          <Button size="sm" variant="quiet" onClick={onPage}>
            Use another page
          </Button>
          <Button size="sm" variant="quiet" onClick={onWords}>
            Describe it in a sentence
          </Button>
        </div>
      </Panel>
      {error ? <Notice boxed>{error}</Notice> : null}
    </div>
  );
}
