"use client";

import { useRef } from "react";

import { readResumeText, resumeStore } from "@/lib/ledger/own-resume";
import { showToast } from "@/lib/ledger/ui-store";

import { Button } from "../ui/Button";

interface ResumeFileProps {
  label: string;
  /** True when choosing a file is the main thing to do. */
  main?: boolean;
  /** Runs after a file was taken, with its name. */
  onAdded?: (name: string) => void;
}

/** Picks a resume. Text files are read here, other files are kept by name. */
export function ResumeFile({ label, main, onAdded }: ResumeFileProps) {
  const input = useRef<HTMLInputElement>(null);
  const read = async (file: File) => {
    const before = resumeStore.get();
    const undo = () => resumeStore.set(before);
    if (/\.txt$/i.test(file.name)) {
      const lines = readResumeText(await file.text());
      if (!lines.length) {
        showToast("We found no lines in this file. Your resume is as it was");
        return;
      }
      resumeStore.set({ ...before, lines, orders: {}, file: file.name });
      showToast(`Read ${lines.length} parts from ${file.name}`, undo);
    } else if (/\.(pdf|docx?)$/i.test(file.name)) {
      resumeStore.set({ ...before, file: file.name });
      showToast(`${file.name} is added. Check the lines and change what is new`, undo);
    } else {
      showToast("Choose a PDF, Word or text file. Your resume is as it was");
      return;
    }
    onAdded?.(file.name);
  };
  return (
    <>
      <input
        ref={input}
        type="file"
        className="hidden-file"
        tabIndex={-1}
        aria-label={label}
        accept=".pdf,.doc,.docx,.txt"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void read(file);
        }}
      />
      <Button icon="up" look={main ? "primary" : "plain"} onClick={() => input.current?.click()}>
        {label}
      </Button>
    </>
  );
}
