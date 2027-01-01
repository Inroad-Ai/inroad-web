"use client";

import { useRef, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { parseResume, type ResumeParseResult } from "@/lib/api-client/client";
import { hasResume, resumeReadLine, type DraftResume } from "@/lib/onboarding/resume";

import { ResumeStory } from "./ResumeStory";

const READ_ERROR = "We could not read that file. You can carry on without it.";

export type ResumePlace = "about" | "job" | "meet" | "customers" | "explore";

const VALUE: Partial<Record<ResumePlace, { tag: string; text: string }>> = {
  job: {
    tag: "Adds a lot here",
    text: "Your skills and past jobs shape the job search, the fit score on each job, and tailored applications.",
  },
  meet: {
    tag: "Helps here",
    text: "We can spot what you share with someone, such as a past employer or school, for your first message.",
  },
};

const NOT_NEEDED: Partial<Record<ResumePlace, string>> = {
  customers: "Your customers come from your product, not your resume, so we do not ask for one.",
  explore: "Exploring an industry does not read your resume, so we do not ask for one.",
};

/** The resume on each setup screen: what it changes there, an upload, or what was read. */
export function ResumeCard({
  place,
  resume,
  token,
  onParsed,
  onRemove,
}: {
  place: ResumePlace;
  resume: DraftResume | null | undefined;
  token: string | null;
  onParsed: (parsed: ResumeParseResult) => void;
  onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const skip = NOT_NEEDED[place];
  if (skip) {
    return (
      <p className="rounded-card border border-line p-3 text-xs text-ink-muted">
        <span className="font-sans-semibold text-ink">Resume: not needed.</span> {skip}
      </p>
    );
  }

  const added = hasResume(resume);
  if (added && place === "about") return <ResumeStory resume={resume} onRemove={onRemove} />;

  async function upload(file: File | undefined) {
    if (!file || !token) return;
    setBusy(true);
    setError(null);
    try {
      onParsed(await parseResume(file, token));
    } catch {
      setError(READ_ERROR);
    } finally {
      setBusy(false);
    }
  }

  const value = VALUE[place];
  return (
    <div
      className={`rounded-card border p-3 sm:p-4 ${
        added
          ? "border-line"
          : place === "about"
            ? "border-dashed border-accent-line bg-accent-subtle"
            : "border-accent-line bg-accent-subtle"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-sans-semibold text-ink">
            {added ? "Resume added" : "Add your resume"}
            {value ? <Badge tone="teal">{value.tag}</Badge> : null}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {added && resume ? (
              resumeReadLine(resume)
            ) : value ? (
              value.text
            ) : (
              <>
                A big help for Find a job, some for Meet people.
                <span className="max-sm:hidden"> Not needed for Find customers or Explore.</span>
              </>
            )}
          </p>
        </div>
        {added ? (
          <Button variant="quiet" size="lg" onClick={onRemove}>
            Remove
          </Button>
        ) : (
          <>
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
              disabled={busy || !token}
              onClick={() => input.current?.click()}
            >
              Choose file
            </Button>
          </>
        )}
      </div>
      {busy ? (
        <div className="mt-2">
          <PipelineLoader variant="inline" heading="Reading your resume" />
        </div>
      ) : null}
      {error ? (
        <Notice size="xs" className="mt-2">
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
