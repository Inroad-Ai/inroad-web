"use client";

import { useState } from "react";

import {
  briefBlocks,
  briefStore,
  BRIEF_META,
  changeBrief,
  NEXT_TEXT,
  RISK_TEXT,
} from "@/lib/ledger/own-brief";
import { copyText, downloadPdf } from "@/lib/ledger/own-files";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { answerStores, askedForName } from "@/lib/ledger/work-reply";
import { MAIN } from "@/lib/ledger/work-threads";

import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { BriefOutline } from "./BriefOutline";
import { BriefPaper } from "./BriefPaper";
import { BriefSide } from "./BriefSide";
import { OwnPage } from "./OwnPage";
import { useRun } from "./use-run";

const READS = [
  "Reading your talk with Farah",
  "Comparing 14 price pages",
  "Looking at the answers you got",
];

/** One page the person can send. Every number has a link to where it comes from. */
export function BriefPage({ state }: LedgerPageProps) {
  const brief = useStore(briefStore);
  const asked = askedForName(useStore(answerStores.of("map")), MAIN);
  const [writing, setWriting] = useState<"risk" | "next">("risk");
  const run = useRun(READS.length, () => {
    const undo = changeBrief(writing === "risk" ? { risk: RISK_TEXT } : { next: NEXT_TEXT });
    showToast("Written from what we know. Read it before you share", undo);
  });
  const write = (part: "risk" | "next") => {
    setWriting(part);
    run.start();
  };
  const share = async () => {
    const copied = await copyText(BRIEF_META.link);
    const undo = brief.shared ? undefined : changeBrief({ shared: true });
    showToast(
      copied
        ? "Link copied. Anyone with it can read, not change"
        : "Your link is on the right. Copy it from there",
      undo,
    );
  };
  const save = () => {
    downloadPdf("Health tech brief, January 2027.pdf", brief.title, briefBlocks(brief, asked));
    showToast("Saved “Health tech brief, January 2027.pdf” to your downloads");
  };
  return (
    <OwnPage
      page="brief"
      title="Your brief"
      icon="file"
      tip="One page you can send. Every number has a link"
      state={state}
      actions={
        <>
          <Button icon="dl" onClick={save}>
            Download as PDF
          </Button>
          <Button look="primary" icon="link" onClick={() => void share()}>
            {brief.shared ? "Copy the link again" : "Get a link to share"}
          </Button>
        </>
      }
    >
      <div className="bfg">
        <BriefOutline brief={brief} onWrite={write} />
        <BriefPaper
          brief={brief}
          asked={asked}
          writing={run.running ? { part: writing, text: READS[run.step] ?? "" } : null}
          onWrite={write}
          onStop={run.stop}
        />
        <BriefSide brief={brief} />
      </div>
    </OwnPage>
  );
}
