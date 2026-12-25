"use client";

import { useId, useState } from "react";

import { Button } from "../ui/Button";

interface TrendChartProps {
  title: string;
  values: number[];
  labels: string[];
  /** Short words under the first and the last point. */
  ends: [string, string];
  /** What one value counts, for example "companies". */
  unit: string;
  height?: number;
}

const WIDTH = 300;

/** A line you can read point by point: move over it, use the arrow keys, or open the numbers. */
export function TrendChart({ title, values, labels, ends, unit, height = 112 }: TrendChartProps) {
  const id = useId();
  const last = values.length - 1;
  const [at, setAt] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const top = Math.max(...values, 1);
  const x = (index: number) => 8 + ((WIDTH - 46) * index) / last;
  const y = (value: number) => height - 22 - ((height - 44) * value) / top;
  const line = values.map((value, index) => `${x(index)} ${y(value)}`).join("L");
  const here = Math.min(at ?? last, last);
  const value = values[here] ?? 0;
  const say = (index: number) => `${labels[index] ?? ""}: ${values[index] ?? 0} ${unit}`;
  const follow = (event: React.PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const place = ((event.clientX - box.left) / box.width) * WIDTH;
    setAt(Math.max(0, Math.min(last, Math.round(((place - 8) / (WIDTH - 46)) * last))));
  };
  return (
    <div className="trd">
      {asTable ? (
        <table id={id}>
          <caption className="sr">{title}</caption>
          <tbody>
            {values.map((entry, index) => (
              <tr key={labels[index]}>
                <th scope="row">{labels[index]}</th>
                <td>{entry}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="trw" onPointerMove={follow} onPointerLeave={() => setAt(null)}>
          <svg className="arc" viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden="true">
            <path className="arc-fill" d={`M${line}L${x(last)} ${height - 22}L8 ${height - 22}Z`} />
            <path className="arc-line" d={`M${line}`} />
            {at === null ? null : (
              <path className="trl" d={`M${x(here)} 6L${x(here)} ${height - 22}`} />
            )}
            <circle className="arc-dot" cx={x(here)} cy={y(value)} r="5" />
            {here === 0 ? null : (
              <text x="8" y={y(values[0] ?? 0) - 9} className="tb">
                {values[0]}
              </text>
            )}
            <text x={x(here) + 10} y={y(value) + (here === last ? 5 : -7)} className="tb">
              {value}
            </text>
            <text x="8" y={height - 4}>
              {at === null ? ends[0] : labels[here]}
            </text>
            {at === null ? (
              <text x={x(last) - 12} y={height - 4}>
                {ends[1]}
              </text>
            ) : null}
          </svg>
          <input
            type="range"
            min={0}
            max={last}
            value={here}
            aria-label={`${title}, point by point`}
            aria-valuetext={say(here)}
            onChange={(event) => setAt(Number(event.target.value))}
            onFocus={() => setAt(here)}
            onBlur={() => setAt(null)}
          />
        </div>
      )}
      <Button
        small
        icon={asTable ? "bars" : "list"}
        className="trt"
        onClick={() => setAsTable(!asTable)}
      >
        {asTable ? "Show the line" : "Show the numbers"}
      </Button>
    </div>
  );
}
