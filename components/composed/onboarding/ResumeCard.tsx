"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { parseResume, type ResumeParseResult } from "@/lib/api-client/client";

const READ_ERROR = "We could not read that file. You can carry on without it.";

/** The box that offers a resume upload. Parsing keeps nothing on the server. */
export function ResumeCard({
  token,
  onParsed,
}: {
  token: string | null;
  onParsed: (parsed: ResumeParseResult, fileName: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File | undefined) {
    if (!file || !token) return;
    setBusy(true);
    setError(null);
    try {
      onParsed(await parseResume(file, token), file.name);
    } catch {
      setError(READ_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-card border border-dashed border-accent-line bg-accent-subtle p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-sans-semibold text-ink">Add your resume</p>
          <p className="text-xs text-ink-muted">
            A big help for Find a job, some for Meet people.
            <span className="max-sm:hidden"> Not needed for Find customers or Explore.</span>
          </p>
        </div>
        <input
          ref={input}
          type="file"
          accept=".pdf,.doc,.docx"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void upload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button
          variant="quiet"
          size="lg"
          loading={busy}
          disabled={!token}
          onClick={() => input.current?.click()}
        >
          {busy ? "Reading" : "Choose file"}
        </Button>
      </div>
      {error ? (
        <Notice size="xs" className="mt-2">
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
