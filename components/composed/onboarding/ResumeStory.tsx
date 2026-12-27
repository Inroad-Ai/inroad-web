"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { storyOf, type DraftResume } from "@/lib/onboarding/resume";

/** Step 1's story from a resume. Open on wide screens; closed to one line on a phone. */
export function ResumeStory({ resume, onRemove }: { resume: DraftResume; onRemove: () => void }) {
  const story = storyOf(resume);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(window.matchMedia("(min-width: 640px)").matches);
  }, []);

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="rounded-card border border-line"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-xs font-sans-semibold text-ink-muted [&::-webkit-details-marker]:hidden">
        <span>
          Your story so far<span className="sm:hidden">: {story.counts}</span>
        </span>
        <span className="text-accent-hover sm:hidden">{open ? "Hide" : "Show"}</span>
      </summary>
      <div className="grid gap-3 px-3 pb-3">
        {story.jobs.length ? (
          <ol className="grid gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
            {story.jobs.map((job, index) => (
              <li
                key={`${job.title}-${index}`}
                className="min-w-0 sm:border-t-2 sm:border-accent-line sm:pt-2"
              >
                <p className="break-words text-sm font-sans-semibold text-ink">{job.title}</p>
                {job.where ? <p className="text-xs text-ink-muted">{job.where}</p> : null}
              </li>
            ))}
          </ol>
        ) : null}
        {story.skills.length ? (
          <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
            {story.skills.map((skill) => (
              <li
                key={skill}
                className="inline-flex h-6 items-center rounded-full bg-accent-subtle px-2.5 text-xs font-sans-semibold text-accent-hover"
              >
                {skill}
              </li>
            ))}
          </ul>
        ) : null}
        {story.project || story.degree ? (
          <p className="text-xs text-ink-muted">
            {story.project ? `Project: ${story.project}.` : ""}
            {story.project && story.degree ? " " : ""}
            {story.degree ? `${story.degree}.` : ""}
          </p>
        ) : null}
        <Button variant="ghost" size="md" className="justify-self-start" onClick={onRemove}>
          Remove resume
        </Button>
      </div>
    </details>
  );
}
