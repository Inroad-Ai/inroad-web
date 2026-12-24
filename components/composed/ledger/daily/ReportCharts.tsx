"use client";

import Link from "next/link";

import type { RangeReport, ReportRange } from "@/lib/ledger/reports-range";
import { pageHref } from "@/lib/ledger/routes";

import { usePipeline } from "../shell/PipelineContext";
import { AskMenu } from "../ui/AskMenu";
import { Section } from "../ui/Section";

import { ReportBars } from "./ReportBars";
import { ReportDots } from "./ReportDots";
import { ReportTable } from "./ReportTable";
import { ReportTrend } from "./ReportTrend";

interface ReportChartsProps {
  shown: RangeReport;
  range: ReportRange;
  table: boolean;
}

export function ReportCharts({ shown, range, table }: ReportChartsProps) {
  const { pipeline, data } = usePipeline();
  const { trend, reasons, speed, leftOut } = data.report;
  const most = Math.max(1, ...shown.leftOut.map((bar) => bar.count));
  const leftTitle =
    range.key === "all"
      ? leftOut.title
      : leftOut.title.replace("this month", range.key === "one" ? "last week" : "in two weeks");
  return (
    <div className="rpg">
      <Section title={trend.title} side={<AskMenu id="trend" label="Ask" about={trend.title} />}>
        {table ? (
          <ReportTable
            name={trend.title}
            head={["When", trend.firstName, trend.secondName]}
            rows={shown.points.map((point) => [point.label, point.first, point.second])}
          />
        ) : (
          <ReportTrend trend={trend} points={shown.points} />
        )}
      </Section>
      <Section
        title={reasons.title}
        side={<AskMenu id="reasons" label="Ask" about={reasons.title} />}
      >
        {table ? (
          <ReportTable
            name={reasons.title}
            head={["What", pipeline === "map" ? "Companies" : "Answered"]}
            rows={shown.reasons.map((bar) => [bar.name, bar.label])}
          />
        ) : (
          <ReportBars bars={shown.reasons} />
        )}
      </Section>
      <Section title={speed.title} side={<AskMenu id="speed" label="Ask" about={speed.title} />}>
        {table ? (
          <ReportTable
            name={speed.title}
            head={["Name", pipeline === "map" ? "Days old" : "Days"]}
            rows={shown.speed.map((bar) => [bar.name, bar.value])}
          />
        ) : (
          <ReportDots bars={shown.speed} unit={speed.unit} />
        )}
      </Section>
      <Section
        title={leftTitle}
        side={
          pipeline === "map" ? (
            <AskMenu id="sources" label="Ask" about={leftOut.title} />
          ) : (
            <Link className="lk" href={pageHref(pipeline, "rules")}>
              Change what we leave out
            </Link>
          )
        }
      >
        {table ? (
          <ReportTable
            name={leftTitle}
            head={[pipeline === "map" ? "Source" : "Why", "How many"]}
            rows={shown.leftOut.map((bar) => [bar.name, bar.count])}
          />
        ) : (
          <ReportBars
            grey
            bars={shown.leftOut.map((bar) => ({
              name: bar.name,
              label: String(bar.count),
              share: bar.count / most,
            }))}
          />
        )}
      </Section>
    </div>
  );
}
