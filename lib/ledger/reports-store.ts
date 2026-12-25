import { z } from "zod";

import { perPipeline } from "./per-pipeline";
import type { RangeReport } from "./reports-range";
import type { PipelineData } from "./types";
import type { PdfBlock } from "./own-pdf";
import { TODAY_TEXT } from "./task-days";

const reportSchema = z.object({
  range: z.string(),
  table: z.boolean(),
  /** The email with the report. It is saved here and nothing is really sent. */
  mail: z.object({ on: z.boolean(), day: z.string(), time: z.string(), to: z.string() }),
  used: z.array(z.string()),
});
export type ReportChoices = z.infer<typeof reportSchema>;

export const REPORT_DAYS = ["Monday", "Wednesday", "Friday"];
export const REPORT_TIMES = ["08:00", "12:00", "16:00"];

const TO = {
  find: "sara@fernlight.example",
  job: "hamza@raza.example",
  meet: "nadia@aslam.example",
  map: "bilal@qureshi.example",
};

export const reportStores = perPipeline<ReportChoices>("reports", reportSchema, (pipeline) => ({
  range: "all",
  table: false,
  mail: { on: false, day: "Friday", time: "16:00", to: TO[pipeline] },
  used: [],
}));

/** The report as a PDF: the same numbers the page shows. */
export function reportBlocks(
  shown: RangeReport,
  report: PipelineData["report"],
  rangeName: string,
): PdfBlock[] {
  const { trend, reasons, speed, leftOut } = report;
  return [
    { kind: "small", text: `${rangeName}. Made on ${TODAY_TEXT}` },
    { kind: "title", text: shown.title },
    { kind: "heading", text: `${trend.title}: ${trend.firstName}` },
    {
      kind: "bars",
      bars: shown.points.map((point) => ({ name: point.label, value: point.first })),
    },
    { kind: "heading", text: `${trend.title}: ${trend.secondName}` },
    {
      kind: "bars",
      bars: shown.points.map((point) => ({ name: point.label, value: point.second })),
    },
    { kind: "heading", text: reasons.title },
    ...shown.reasons.map((bar): PdfBlock => ({ kind: "text", text: `${bar.name}: ${bar.label}` })),
    { kind: "heading", text: `${speed.title}, in ${speed.unit}` },
    { kind: "bars", bars: shown.speed },
    { kind: "heading", text: leftOut.title },
    { kind: "bars", bars: shown.leftOut.map((bar) => ({ name: bar.name, value: bar.count })) },
  ];
}
