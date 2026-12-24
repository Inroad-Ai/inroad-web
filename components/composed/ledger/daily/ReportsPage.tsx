"use client";

import { useRouter } from "next/navigation";

import { downloadPdf } from "@/lib/ledger/own-files";
import { RANGES, reportFor } from "@/lib/ledger/reports-range";
import { reportBlocks, reportStores } from "@/lib/ledger/reports-store";
import { pageHref } from "@/lib/ledger/routes";
import type { PipelineKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

import { ReportCharts } from "./ReportCharts";
import { ReportIdeas } from "./ReportIdeas";
import { ReportMail } from "./ReportMail";

const LEARNT: Record<PipelineKey, { line: string; button: string }> = {
  find: {
    line: "Emails about a refund or complaint problem work best. Write those first.",
    button: "Write 2 emails like that",
  },
  job: {
    line: "Notes that show one project with one result work best.",
    button: "Write 2 notes like that",
  },
  meet: {
    line: "People answer most when you offer help.",
    button: "Write 2 messages like that",
  },
  map: {
    line: "Clinic software comes second, and needs less money to start.",
    button: "Add this to my brief",
  },
};

export function ReportsPage({ state }: LedgerPageProps) {
  const { pipeline, data } = usePipeline();
  const router = useRouter();
  const { messages } = useWork();
  const choices = useStore(reportStores.of(pipeline));
  const { view, retry } = usePageState(state);
  const ranges = RANGES[pipeline];
  const range = ranges.find((entry) => entry.key === choices.range) ?? ranges[0];
  if (!range) return null;
  const sentNow = messages.filter((message) => message.status === "sent").length;
  const shown = reportFor(pipeline, data.report, range, sentNow);
  const set = (change: Partial<typeof choices>) =>
    reportStores.change(pipeline, (current) => ({ ...current, ...change }));
  const save = () => {
    downloadPdf("inroad-report.pdf", "Report", reportBlocks(shown, data.report, range.name));
    showToast("Saved to your downloads");
  };

  return (
    <Page
      title="Reports"
      icon="bars"
      tip="Counted from your own messages and lists"
      actions={
        view === "ready" ? (
          <>
            <ReportMail />
            <Button icon="dl" onClick={save}>
              Download as PDF
            </Button>
          </>
        ) : null
      }
    >
      {view === "load" ? <PageLoading shape="reports" /> : null}
      {view === "fail" ? <PageFailed page="reports" onRetry={retry} /> : null}
      {view === "empty" ? <PageEmpty page="reports" /> : null}
      {view === "ready" ? (
        <>
          <div className="hh">
            <div>
              <p className="big">{shown.title}</p>
              <p className="ld">{LEARNT[pipeline].line}</p>
            </div>
            <span className="gx" />
            <span className="vws s" role="group" aria-label="How far back">
              {ranges.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  aria-pressed={entry.key === range.key}
                  onClick={() => set({ range: entry.key })}
                >
                  {entry.name}
                </button>
              ))}
            </span>
            <IconButton
              icon={choices.table ? "bars" : "grid"}
              label={choices.table ? "Show as charts" : "Show as tables"}
              tip={choices.table ? "Show as charts" : "Show as tables"}
              onClick={() => set({ table: !choices.table })}
            />
            <Button
              look="primary"
              onClick={() =>
                router.push(pageHref(pipeline, pipeline === "map" ? "brief" : "write"))
              }
            >
              {LEARNT[pipeline].button}
            </Button>
          </div>
          <ReportCharts shown={shown} range={range} table={choices.table} />
          <ReportIdeas />
        </>
      ) : null}
    </Page>
  );
}
