import dynamic from "next/dynamic";

import { DataTable } from "@/components/ui/DataTable";
import { Skeleton } from "@/components/ui/Skeleton";
import { chartRows, formatFigure, type AskChart as Chart } from "@/lib/ask/visuals";

import { AskBars } from "./AskBars";
import { AskFigure } from "./AskFigure";
import { SeriesKey } from "./SeriesKey";

const loading = () => <Skeleton className="h-chart rounded-card" />;
const LineChart = dynamic(() => import("@/components/ui/LineChart").then((m) => m.LineChart), {
  ssr: false,
  loading,
});
const PieChart = dynamic(() => import("@/components/ui/PieChart").then((m) => m.PieChart), {
  ssr: false,
  loading,
});

export function AskChart({ chart }: { chart: Chart }) {
  const say = (value: number | null) =>
    value === null ? "Not known" : formatFigure(value, chart.unit);
  return (
    <AskFigure {...chart}>
      {chart.chart === "bar" ? (
        <AskBars chart={chart} />
      ) : chart.chart === "pie" ? (
        <div className="grid items-center gap-4 sm:grid-cols-2">
          <PieChart values={chart.series[0].values.map((v) => v ?? 0)} />
          <SeriesKey names={chart.labels} figures={chart.series[0].values.map(say)} />
        </div>
      ) : (
        <>
          <SeriesKey names={chart.series.map((s) => s.name)} />
          <LineChart
            rows={chartRows(chart)}
            series={chart.series.map((s, i) => ({ key: `s${i}`, name: s.name }))}
            format={(value) => formatFigure(value, chart.unit)}
          />
          <details className="mt-3 text-sm">
            <summary className="w-fit cursor-pointer py-1 text-ink-muted hover:text-ink">
              Show the figures
            </summary>
            <div className="mt-2">
              <DataTable
                columns={[
                  { key: "label", label: "" },
                  ...chart.series.map((s, i) => ({ key: `s${i}`, label: s.name })),
                ]}
                rows={chart.labels.map((label, at) => ({
                  id: `r${at}`,
                  cells: {
                    label,
                    ...Object.fromEntries(chart.series.map((s, i) => [`s${i}`, say(s.values[at])])),
                  },
                }))}
              />
            </div>
          </details>
        </>
      )}
    </AskFigure>
  );
}
