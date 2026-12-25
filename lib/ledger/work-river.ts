import { dataFor } from "./account";
import type { PipelineKey } from "./types";
import type { Work } from "./work";

export interface RiverStep {
  name: string;
  tip: string;
  count: number;
}

/** How many got this far or further. Every number after the reading comes from the live lists. */
export function riverSteps(pipeline: PipelineKey, work: Work): RiverStep[] {
  const data = dataFor(pipeline, work);
  const from = (column: number) =>
    work.board.slice(column).reduce((sum, entry) => sum + entry.cards.length + entry.more, 0);
  const added = work.items.length - data.items.length;
  const last = data.board.length - 1;
  const live: Record<string, number> =
    pipeline === "map"
      ? { "Worth knowing": work.items.length, Questions: from(0), Answers: from(2) }
      : {
          [data.river[2]?.name ?? ""]: from(0),
          [data.river[3]?.name ?? ""]: from(1),
          [data.river[4]?.name ?? ""]: from(2),
          [data.river[5]?.name ?? ""]: from(last),
        };
  return data.river.map((step, index) => {
    const grows = index < 2 && !(step.name in live) ? Math.max(added, 0) : 0;
    const fits = index === 1 && pipeline !== "map" ? added : grows;
    if (work.setupRows && index === 1 && pipeline !== "map")
      return { name: step.name, tip: step.tip, count: work.items.length };
    return { name: step.name, tip: step.tip, count: live[step.name] ?? step.count + fits };
  });
}

/** The shape of the river: a wide band that gets narrower as the counts fall. */
export function riverPath(counts: number[], width = 1140, height = 92): string {
  const first = Math.max(counts[0] ?? 1, 1);
  const thick = (count: number) => 12 + (height - 22) * Math.sqrt(Math.min(count, first) / first);
  const step = width / counts.length;
  const points: [number, number][] = [
    [0, thick(first)],
    ...counts.map((count, index): [number, number] => [step * (index + 0.5), thick(count)]),
    [width, thick(counts.at(-1) ?? 0) * 0.9],
  ];
  const middle = height / 2;
  const round = (value: number) => Math.round(value * 10) / 10;
  const curve = (side: 1 | -1, list: [number, number][]) =>
    list
      .slice(1)
      .map(([x, size], index) => {
        const [fromX, fromSize] = list[index] ?? [0, 0];
        const between = round((fromX + x) / 2);
        const start = round(middle + (side * fromSize) / 2);
        const end = round(middle + (side * size) / 2);
        return `C${between} ${start} ${between} ${end} ${round(x)} ${end}`;
      })
      .join("");
  const back = [...points].reverse();
  const top = round(middle - thick(first) / 2);
  const foot = round(middle + (back[0]?.[1] ?? 0) / 2);
  return `M0 ${top}${curve(-1, points)}L${width} ${foot}${curve(1, back)}Z`;
}
