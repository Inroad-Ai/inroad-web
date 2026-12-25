import { SPLIT } from "./reports-data";
import type { PipelineData, PipelineKey } from "./types";

type Report = PipelineData["report"];
type TrendPoint = Report["trend"]["points"][number];

export interface ReportRange {
  key: string;
  name: string;
  /** How many weeks or quarters, counted from the newest. */
  last: number;
}

export const RANGES: Record<PipelineKey, ReportRange[]> = {
  find: weeks(),
  job: weeks(),
  meet: weeks(),
  map: [
    { key: "all", name: "This year", last: 4 },
    { key: "two", name: "Last 6 months", last: 2 },
    { key: "one", name: "Last 3 months", last: 1 },
  ],
};

function weeks(): ReportRange[] {
  return [
    { key: "all", name: "All weeks", last: 3 },
    { key: "two", name: "Last 2 weeks", last: 2 },
    { key: "one", name: "Last week", last: 1 },
  ];
}

const sum = (numbers: number[]) => numbers.reduce((total, value) => total + value, 0);

export interface RangeReport {
  title: string;
  points: TrendPoint[];
  reasons: { name: string; label: string; share: number }[];
  speed: { name: string; value: number }[];
  leftOut: { name: string; count: number }[];
}

const WHO: Record<PipelineKey, string> = {
  find: "people",
  job: "companies",
  meet: "people",
  map: "",
};

/** The report for the chosen time. Only the longest one also counts what was sent this week. */
export function reportFor(
  pipeline: PipelineKey,
  report: Report,
  range: ReportRange,
  sentToday = 0,
): RangeReport {
  const all = report.trend.points;
  const sentNow = range.last >= all.length ? sentToday : 0;
  const from = Math.max(0, all.length - range.last);
  const own = SPLIT[pipeline];
  const points = all.slice(from);
  const inRange = <T>(values: T[] | undefined) => (values ?? []).slice(from);

  if (pipeline === "map") {
    const parts = sum(points.map((point) => point.second));
    const total = sum(points.map((point) => point.first));
    return {
      title:
        points.length === all.length
          ? report.title
          : `${parts} of ${total} new companies are in Remote monitoring`,
      points,
      reasons: report.reasons.bars,
      speed: report.speed.bars,
      leftOut: report.leftOut.bars.map((bar) => ({
        name: bar.name,
        count: sum(inRange(own.leftOut[bar.name])),
      })),
    };
  }

  const answered = sum(points.map((point) => point.second));
  const sent = sum(points.map((point) => point.first)) + sentNow;
  return {
    title: `${answered} of ${sent} ${WHO[pipeline]} answered`,
    points: sentNow ? [...points, { label: "This week", first: sentNow, second: 0 }] : points,
    reasons: report.reasons.bars.flatMap((bar) => {
      const parts = inRange(own.reasons[bar.name]);
      const out = sum(parts.map(([count]) => count));
      const back = sum(parts.map(([, count]) => count));
      return out ? [{ name: bar.name, label: `${back} of ${out}`, share: back / out }] : [];
    }),
    speed: report.speed.bars.filter((bar) => (own.answeredIn[bar.name] ?? from) >= from),
    leftOut: report.leftOut.bars.map((bar) => ({
      name: bar.name,
      count: sum(inRange(own.leftOut[bar.name])),
    })),
  };
}
