import { z } from "zod";

const table = z
  .object({
    kind: z.literal("table"),
    title: z.string(),
    columns: z.array(z.string()).min(1),
    rows: z.array(z.array(z.union([z.string(), z.number(), z.null()]))),
    source: z.string(),
    note: z.string(),
    checked: z.boolean(),
  })
  .refine((t) => t.rows.every((row) => row.length === t.columns.length));

const chart = z
  .object({
    kind: z.literal("chart"),
    chart: z.enum(["bar", "line", "pie"]),
    title: z.string(),
    labels: z.array(z.string()).min(1),
    series: z.array(z.object({ name: z.string(), values: z.array(z.number().nullable()) })).min(1),
    unit: z.string(),
    source: z.string(),
    note: z.string(),
    checked: z.boolean(),
  })
  .refine((c) => c.series.every((s) => s.values.length === c.labels.length));

const diagram = z
  .object({
    kind: z.literal("diagram"),
    layout: z.enum(["flow", "timeline", "mindmap"]),
    title: z.string(),
    boxes: z.array(z.object({ id: z.string(), label: z.string(), when: z.string() })).min(1),
    arrows: z.array(z.object({ start: z.string(), end: z.string(), label: z.string() })),
    source: z.string(),
  })
  .refine((d) => {
    const ids = new Set(d.boxes.map((b) => b.id));
    return d.arrows.every((a) => ids.has(a.start) && ids.has(a.end));
  });

const visual = z.union([table, chart, diagram]);

export type AskTable = z.infer<typeof table>;
export type AskChart = z.infer<typeof chart>;
export type AskDiagram = z.infer<typeof diagram>;

/** A table, chart or diagram an answer sent, or null when it does not hold together. */
export function readVisual(block: unknown): AskTable | AskChart | AskDiagram | null {
  return visual.safeParse(block).data ?? null;
}

export type ChartRow = { at: number; label: string } & Record<string, string | number | null>;

/** One row a label, with a plain key a series: a name may hold a dot, which a chart reads as a path. */
export function chartRows({ labels, series }: Pick<AskChart, "labels" | "series">): ChartRow[] {
  return labels.map((label, at) => ({
    at,
    label,
    ...Object.fromEntries(series.map((s, i) => [`s${i}`, s.values[at]])),
  }));
}

/** Where a bar starts and how long it is, as shares of the track. Zero is always on the track. */
export function barSpan(value: number, all: number[]): { start: number; size: number } {
  const low = Math.min(0, ...all);
  const range = Math.max(0, ...all) - low || 1;
  return { start: (Math.min(0, value) - low) / range, size: Math.abs(value) / range };
}

const FIGURE = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** "$1,200", "12%" or "12": a unit that is a word is said once, beside the chart. */
export function formatFigure(value: number, unit: string): string {
  const size = FIGURE.format(Math.abs(value));
  const sign = value < 0 ? "-" : "";
  if (/^\p{Sc}$/u.test(unit)) return `${sign}${unit}${size}`;
  return `${sign}${size}${unit === "%" ? "%" : ""}`;
}

/** Every mark becomes a character code, so a label can never be read as Mermaid code. */
const escaped = (label: string) =>
  label
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[^\p{L}\p{N} ]/gu, (mark) => `#${mark.codePointAt(0)};`);

const boxLabel = (box: AskDiagram["boxes"][number]) =>
  box.when ? `${box.when}: ${box.label}` : box.label;

export function diagramText({ layout, boxes, arrows }: AskDiagram): string {
  const names = new Map(boxes.map((box, i) => [box.id, `n${i}`]));
  return [
    `flowchart ${layout === "mindmap" ? "LR" : "TB"}`,
    ...boxes.map((box) => `${names.get(box.id)}["${escaped(boxLabel(box))}"]`),
    ...arrows.map(({ start, end, label }) => {
      const words = label.trim() ? `|"${escaped(label)}"|` : "";
      return `${names.get(start)} -->${words} ${names.get(end)}`;
    }),
  ].join("\n");
}

/** The diagram in words, for anyone who cannot see it. */
export function diagramSteps({ boxes, arrows }: AskDiagram): string[] {
  const labels = new Map(boxes.map((box) => [box.id, boxLabel(box)]));
  const joined = new Set(arrows.flatMap((a) => [a.start, a.end]));
  return [
    ...arrows.map(
      (a) =>
        `${labels.get(a.start)} leads to ${labels.get(a.end)}${a.label ? ` (${a.label})` : ""}`,
    ),
    ...boxes.filter((box) => !joined.has(box.id)).map(boxLabel),
  ];
}
