"use client";

import { runs } from "@/lib/ledger/setup-run";
import { useStore } from "@/lib/ledger/use-store";

import { Notice } from "../ui/Notice";

import { usePipeline } from "./PipelineContext";
import { useFirstDay } from "./use-first-day";

interface ExampleNoteProps {
  title: string;
  /** What on this page is not about what the person asked for. */
  children: string;
}

/** Says that a page shows an example, to somebody who asked for something we have no data for. */
export function ExampleNote({ title, children }: ExampleNoteProps) {
  const { pipeline } = usePipeline();
  const { own } = useFirstDay();
  const { text } = useStore(runs.of(pipeline));
  if (!own) return null;
  const asked = text.replace(/[.\s]+$/, "");
  return (
    <Notice tone="no" icon="info" title={title}>
      {asked ? `You asked for “${asked}”. ` : ""}
      {children}
    </Notice>
  );
}
