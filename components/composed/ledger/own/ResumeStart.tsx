"use client";

import { useState } from "react";

import { resumeStore } from "@/lib/ledger/own-resume";
import { showToast } from "@/lib/ledger/ui-store";

import { useLeaveState } from "../states/use-page-state";
import { Button } from "../ui/Button";

import { ResumeFile } from "./ResumeFile";
import { RunLine } from "./RunLine";
import { useRun } from "./use-run";

const STEPS = ["Reading", "Finding your projects", "Putting them in order for 4 jobs"];

/** The first step of the resume page: choose a file, or write down one project. */
export function ResumeStart() {
  const leave = useLeaveState();
  const [from, setFrom] = useState("");
  const [writing, setWriting] = useState(false);
  const [name, setName] = useState("");
  const [did, setDid] = useState("");
  const run = useRun(STEPS.length, leave, 900);
  const begin = (source: string) => {
    setFrom(source);
    run.start();
  };
  const save = () => {
    const before = resumeStore.get();
    const line = { id: "first", title: name.trim(), sub: "", text: did.trim() };
    resumeStore.set({ ...before, lines: [line], orders: {}, file: "" });
    showToast(`${line.title} is the first part of your resume`, () => resumeStore.set(before));
    begin(line.title);
  };
  if (run.running) return <RunLine text={STEPS[run.step] ?? ""} detail={from} onStop={run.stop} />;
  if (!writing)
    return (
      <div className="rw">
        <ResumeFile label="Choose a file" main onAdded={begin} />
        <Button icon="edit" onClick={() => setWriting(true)}>
          Write down one project
        </Button>
      </div>
    );
  return (
    <form
      className="sts"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim() && did.trim()) save();
      }}
    >
      <label htmlFor="project-name">What did you make?</label>
      <input
        id="project-name"
        className="stf"
        type="text"
        required
        autoFocus
        placeholder="Clinic booking app"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <label htmlFor="project-did">What did you do, and what changed?</label>
      <textarea
        id="project-did"
        className="stf"
        rows={3}
        required
        placeholder="I made the date button bigger, and older patients found it."
        value={did}
        onChange={(event) => setDid(event.target.value)}
      />
      <div className="rw">
        <Button look="primary" type="submit">
          Make my resume
        </Button>
        <Button look="quiet" onClick={() => setWriting(false)}>
          Back
        </Button>
      </div>
    </form>
  );
}
