"use client";

import { useRef } from "react";

import { readResumeText, resumeStore } from "@/lib/ledger/own-resume";
import { showToast } from "@/lib/ledger/ui-store";

import { Button } from "../ui/Button";

/** Picks a newer resume. Text files are read here, other files are kept by name. */
export function ResumeFile() {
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
      return;
    }
    if (!/\.(pdf|docx?)$/i.test(file.name)) {
      showToast("Choose a PDF, Word or text file. Your resume is as it was");
      return;
    }
    resumeStore.set({ ...before, file: file.name });
    showToast(`${file.name} is added. Check the lines and change what is new`, undo);
  };
  return (
    <>
      <input
        ref={input}
        type="file"
        className="off"
        tabIndex={-1}
        aria-label="Choose your newer resume"
        accept=".pdf,.doc,.docx,.txt"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void read(file);
        }}
      />
      <Button icon="up" onClick={() => input.current?.click()}>
        Add a newer resume
      </Button>
    </>
  );
}
