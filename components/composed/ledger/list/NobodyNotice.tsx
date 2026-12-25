"use client";

import { useEffect, useState } from "react";

import type { Item } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { findPerson } from "@/lib/ledger/work-new";

import { usePipeline } from "../shell/PipelineContext";
import { useRunText } from "../shell/use-run-text";
import { Button } from "../ui/Button";
import { Notice } from "../ui/Notice";

const LOOK_TIME = 1800;

/** Says that nobody is named yet, and looks again in more places. */
export function NobodyNotice({ item }: { item: Item }) {
  const { pipeline } = usePipeline();
  const runText = useRunText();
  const [step, setStep] = useState<"start" | "looking" | "none">("start");

  useEffect(() => {
    if (step !== "looking") return;
    const timer = window.setTimeout(() => {
      const found = findPerson(pipeline, item);
      setStep("none");
      if (found.name) showToast(`Found ${found.name} at ${item.name}`, found.undo);
    }, LOOK_TIME);
    return () => window.clearTimeout(timer);
  }, [step, pipeline, item]);

  if (step === "none")
    return (
      <Notice tone="am" icon="user" title="Still nobody named in public">
        {runText("We read their talks and press pages too. We look again tomorrow at 08:00.")}
      </Notice>
    );
  return (
    <Notice
      tone="am"
      icon="user"
      title={pipeline === "job" ? "No name in the post" : "Nobody to write to yet"}
      actions={
        <Button
          small
          icon="search"
          disabled={step === "looking"}
          onClick={() => setStep("looking")}
        >
          {step === "looking" ? "Reading talks and press pages" : "Look again in more places"}
        </Button>
      }
    >
      {pipeline === "job"
        ? "We copy the note and open their form."
        : "Their team page has no names."}
    </Notice>
  );
}
