"use client";

import { linesFor, moveLine, resumeStore, RESUME_PERSON } from "@/lib/ledger/own-resume";
import type { Resume, ResumeJob } from "@/lib/ledger/own-resume";
import { showToast } from "@/lib/ledger/ui-store";

import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";

import { EditText } from "./EditText";

interface ResumePaperProps {
  resume: Resume;
  job: ResumeJob;
  /** The line that is open for typing, or an empty string. */
  editing: string;
  onEdit: (id: string) => void;
}

/** The resume as paper. Every line can be typed in and moved up or down. */
export function ResumePaper({ resume, job, editing, onEdit }: ResumePaperProps) {
  const lines = linesFor(resume, job);
  const change = (next: Resume, text: string) => {
    const before = resumeStore.get();
    resumeStore.set(next);
    showToast(text, () => resumeStore.set(before));
  };
  const save = (id: string, text: string) => {
    onEdit("");
    const next =
      id === "tools"
        ? { ...resume, tools: text }
        : {
            ...resume,
            lines: resume.lines.map((line) => (line.id === id ? { ...line, text } : line)),
          };
    change(next, "Saved in every version of your resume");
  };
  const move = (id: string, title: string, by: -1 | 1) =>
    change(
      moveLine(resume, job, id, by),
      `${title} moved ${by < 0 ? "up" : "down"} for ${job.name}`,
    );
  return (
    <article className="pap" aria-label={`Resume for ${job.name}`}>
      <h3>{RESUME_PERSON.name}</h3>
      <p className="mu">{RESUME_PERSON.line}</p>
      {lines.map((line, index) => (
        <div key={line.id} className={`ri ${index === 0 ? "mv" : ""}`}>
          <b>{line.title}</b>
          <small>{line.sub}</small>
          {editing === line.id ? (
            <EditText
              label={line.title}
              value={line.text}
              hint={
                line.id === "tests"
                  ? "Say how many missed it before and after, only if you counted."
                  : undefined
              }
              onSave={(text) => save(line.id, text)}
              onCancel={() => onEdit("")}
            />
          ) : (
            <p>{line.text}</p>
          )}
          {index === 0 ? (
            <span className="mvd">
              <Icon name="up" size={13} />
              Moved to the top
            </span>
          ) : null}
          {editing === line.id ? null : (
            <span className="rib">
              {index > 0 ? (
                <IconButton
                  icon="up"
                  size={15}
                  label={`Move ${line.title} up`}
                  onClick={() => move(line.id, line.title, -1)}
                />
              ) : null}
              {index < lines.length - 1 ? (
                <IconButton
                  icon="dn"
                  size={15}
                  label={`Move ${line.title} down`}
                  onClick={() => move(line.id, line.title, 1)}
                />
              ) : null}
              <IconButton
                icon="edit"
                size={15}
                label={`Change ${line.title}`}
                onClick={() => onEdit(line.id)}
              />
            </span>
          )}
        </div>
      ))}
      <div className="ri">
        <b>Tools</b>
        {editing === "tools" ? (
          <EditText
            label="Tools"
            value={resume.tools}
            onSave={(text) => save("tools", text)}
            onCancel={() => onEdit("")}
          />
        ) : (
          <>
            <p>{resume.tools}</p>
            <span className="rib">
              <IconButton
                icon="edit"
                size={15}
                label="Change your tools"
                onClick={() => onEdit("tools")}
              />
            </span>
          </>
        )}
      </div>
    </article>
  );
}
