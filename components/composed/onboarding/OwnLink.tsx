"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { readOnboardingLink, type LinkRead } from "@/lib/api-client/client";
import type { PrefillRow } from "@/lib/api-client/pending-paths";
import { detectLink } from "@/lib/onboarding-links";

import { describedBy, Question } from "./Question";

/** What a link's page added besides its rows. */
export type LinkExtras = Pick<LinkRead, "about" | "resume">;

/** A link the person adds themselves. What the page says fills empty facts; a portfolio
 * is read with its own pages, its profile links and any resume it links to. */
export function OwnLink({
  id,
  label,
  hint,
  rows,
  name,
  token,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  rows: PrefillRow[];
  name: string | null;
  token: string | null;
  /** One update for everything read, so nothing read is lost to a second save. */
  onChange: (rows: PrefillRow[], name: string | null, extras?: LinkExtras) => void;
}) {
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function add() {
    const found = detectLink(link);
    if (!found) {
      setError(
        "That does not look like a link we know. Try a GitHub, YouTube, X, Threads or website address.",
      );
      return;
    }
    setError(null);
    const pasted = link;
    const own: PrefillRow = { key: found.key, value: found.value, source: "told", basis: "told" };
    const kept = rows.filter((row) => row.key !== found.key);
    setLink("");
    if (!token) {
      onChange([...kept, own], name);
      return;
    }
    setBusy(true);
    try {
      const read = await readOnboardingLink(pasted, token);
      const filled = read.rows.filter(
        (row) => !kept.some((k) => k.key === row.key) && row.key !== found.key,
      );
      onChange([...kept, own, ...filled], name || read.name || null, {
        about: read.about,
        resume: read.resume,
      });
    } catch {
      // The link itself is still kept; only the facts read from its page are missing.
      onChange([...kept, own], name);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void add();
      }}
    >
      <Question id={id} label={label} hint={hint} error={error}>
        <div className="flex gap-2">
          <Input
            id={id}
            inputMode="url"
            autoComplete="url"
            placeholder="https://"
            className="max-sm:text-base"
            aria-describedby={describedBy(id, hint, error)}
            aria-invalid={error ? true : undefined}
            value={link}
            onChange={(event) => setLink(event.target.value)}
          />
          <Button type="submit" variant="quiet" size="lg" disabled={busy || !link.trim()}>
            Add link
          </Button>
        </div>
        {busy ? (
          <div className="mt-2">
            <PipelineLoader
              variant="inline"
              heading="Reading the page, its links and any resume on it"
              tagline="This can take a minute."
            />
          </div>
        ) : null}
      </Question>
    </form>
  );
}
