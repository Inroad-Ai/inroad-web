"use client";

import { useMemo, useRef } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { useProfile } from "@/hooks/useProfile";
import { invalidate } from "@/lib/data/use-live";
import { applyEdits, resumeDocument, type ResumeEdit } from "@/lib/resume/document";
import { resumePage } from "@/lib/resume/page";
import { RESUME_TEMPLATES, type ResumeTemplateId } from "@/lib/resume/templates";
import { resumeWord, WORD_TYPE } from "@/lib/resume/word";
import { useUserState } from "@/lib/workspace/store";

const TABS = Object.entries(RESUME_TEMPLATES).map(([id, { label }]) => ({ id, label }));
const FIRST: ResumeTemplateId = "classic";

function saveFile(name: string, data: Uint8Array) {
  const url = URL.createObjectURL(new Blob([data], { type: WORD_TYPE }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoking at once can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** The person's whole resume with their accepted changes in it, to look at and to keep. */
export function ResumeDownload({
  company,
  edits,
  addedSkills,
}: {
  company: string;
  edits: ResumeEdit[];
  addedSkills: string[];
}) {
  const { profile, loading, error } = useProfile();
  const [chosen, setChosen] = useUserState<ResumeTemplateId>("js:resume-template", FIRST);
  const template = RESUME_TEMPLATES[chosen] ?? RESUME_TEMPLATES[FIRST];
  const frame = useRef<HTMLIFrameElement>(null);

  const made = useMemo(() => {
    if (!profile) return null;
    const { resume, missed } = applyEdits(profile, edits, addedSkills);
    const doc = resumeDocument(resume);
    const title = `${doc.name || "Resume"} - ${company}`.replace(/[\\/:*?"<>|]/g, " ");
    return { doc, title, missed, page: resumePage(doc, template, title) };
  }, [profile, edits, addedSkills, company, template]);

  function savePdf() {
    const view = frame.current?.contentWindow;
    if (!view || !made) return;
    // Chrome names the PDF after the tab, not the page being printed.
    const before = document.title;
    document.title = made.title;
    view.addEventListener("afterprint", () => (document.title = before), { once: true });
    view.focus();
    view.print();
  }

  if (error) {
    return (
      <Notice boxed>
        Could not load your resume.{" "}
        <Button size="xs" variant="ghost" onClick={() => invalidate("profile")}>
          Try again
        </Button>
      </Notice>
    );
  }
  if (loading || !made) return <Skeleton className="h-96 w-full rounded-md" />;
  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={TABS}
          activeId={chosen}
          onChange={(id) => setChosen(id as ResumeTemplateId)}
          phoneColumns={3}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => saveFile(`${made.title}.docx`, resumeWord(made.doc, template))}
          >
            Download Word file
          </Button>
          <Button variant="quiet" size="sm" onClick={savePdf}>
            Save as PDF
          </Button>
        </div>
      </div>
      <p className="text-xs text-ink-muted">
        {template.note} For a PDF, choose &quot;Save as PDF&quot; in the window that opens.
      </p>
      {made.missed.length ? (
        <Notice boxed>
          {made.missed.length === 1 ? "One accepted change is" : "Some accepted changes are"} not in
          the file, because that line is no longer on your resume.
        </Notice>
      ) : null}
      <iframe
        ref={frame}
        title="Your resume for this job"
        srcDoc={made.page}
        className="h-[40rem] w-full rounded-md border border-line bg-white"
      />
    </div>
  );
}
