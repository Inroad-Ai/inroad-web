import type { ReactNode } from "react";

import { resultCells } from "@/lib/ledger/setup-own-facts";
import type { Run } from "@/lib/ledger/setup-run";
import type { PipelineKey } from "@/lib/ledger/types";

import { Bone } from "../../ui/Bone";
import { Chip } from "../../ui/Chip";
import { Face } from "../../ui/Face";
import { RowMark } from "../RowMark";

/** When each cell of a row fills in, counted in steps after the row appears. */
const ORDER: Record<PipelineKey, number[]> = {
  find: [0, 1, 3, 5],
  job: [0, 2, 4, 1],
  meet: [0, 2, 3, 4],
  map: [0, 1, 2],
};
const WIDTH: Record<PipelineKey, number[]> = {
  find: [80, 40, 70, 50],
  job: [80, 50, 70, 40],
  meet: [70, 80, 50, 50],
  map: [70, 80, 40],
};

function firstCell(pipeline: PipelineKey, row: number, cells: string[]): ReactNode {
  const [name = "", under = ""] = cells;
  if (pipeline === "job")
    return (
      <>
        <RowMark pipeline={pipeline} row={row} size={22} />
        <span>
          <b>{name}</b>
          <small>{under}</small>
        </span>
      </>
    );
  return (
    <>
      <RowMark pipeline={pipeline} row={row} size={pipeline === "meet" ? 24 : 22} />
      <b>{name}</b>
    </>
  );
}

function cellContent(pipeline: PipelineKey, column: number, text: string): ReactNode {
  if (pipeline === "find") {
    if (column === 1) return <Chip>{text}</Chip>;
    if (column === 2)
      return text ? (
        <span className="f1">
          <Face name={text} size={20} />
          {text}
        </span>
      ) : (
        <span className="mu">Nobody found yet</span>
      );
    if (column === 3) return text ? <Chip>{text}</Chip> : <span className="mu">None</span>;
  }
  if (pipeline === "job") {
    if (column === 1) return <Chip tone={text === "Nothing" ? undefined : "am"}>{text}</Chip>;
    if (column === 2 && text === "Not listed") return <span className="mu">Not listed</span>;
  }
  if (pipeline === "meet") {
    if (column === 2) return <Chip>{text}</Chip>;
    if (column === 3) return <Chip tone={text === "Email" ? "bl" : "no"}>{text}</Chip>;
  }
  return text;
}

/** One result. Its cells fill in one after the other. */
export function ResultCells({
  pipeline,
  run,
  row,
  since,
  halted,
}: {
  pipeline: PipelineKey;
  run: Run;
  row: number;
  /** Seconds since the row appeared. */
  since: number;
  /** The work is not going on, so an empty cell is not on its way. */
  halted: boolean;
}) {
  const cells = resultCells(pipeline, run, row);
  const rest = cells.slice(pipeline === "job" ? 2 : 1);
  return (
    <>
      <td>
        <button type="button" className="f1 rwb">
          {firstCell(pipeline, row, cells)}
        </button>
      </td>
      {rest.map((text, column) => (
        <td key={column}>
          {since >= 0.5 + (ORDER[pipeline][column] ?? 0) * 0.75 ? (
            cellContent(pipeline, column, text)
          ) : halted ? (
            <span className="mu">Not checked yet</span>
          ) : (
            <Bone width={`${WIDTH[pipeline][column] ?? 70}%`} />
          )}
        </td>
      ))}
    </>
  );
}
