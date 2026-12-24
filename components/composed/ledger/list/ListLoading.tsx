"use client";

import { useEffect, useState } from "react";

import type { ListColumn } from "@/lib/ledger/list-columns";
import type { Item } from "@/lib/ledger/types";

import { usePipeline } from "../shell/PipelineContext";
import { Bone } from "../ui/Bone";
import { Button } from "../ui/Button";

import { ListCell } from "./ListCell";

const PAGES = 6;
const PAGE_TIME = 700;
/** How many cells of the last rows are known while we still read. */
const KNOWN = [99, 99, 5, 3, 1];

interface ListLoadingProps {
  columns: ListColumn[];
  rows: Item[];
  /** True while a search runs. Without it the page only waits. */
  counting: boolean;
  onDone: () => void;
  onStop: () => void;
}

/** The list while new rows arrive: what is known shows, the rest is still grey. */
export function ListLoading({ columns, rows, counting, onDone, onStop }: ListLoadingProps) {
  const { pipeline, data } = usePipeline();
  const [read, setRead] = useState(counting ? 0 : PAGES / 2);

  useEffect(() => {
    if (!counting) return;
    const timer = window.setTimeout(() => {
      if (read >= PAGES) onDone();
      else setRead(read + 1);
    }, PAGE_TIME);
    return () => window.clearTimeout(timer);
  }, [counting, read, onDone]);

  return (
    <>
      <div className="ldl">
        <span className="sn" />
        <b>{data.live.helpers[0]?.now ?? "Reading the pages"}</b>
        <span className="mu" aria-live="polite">
          {read} of {PAGES} read. New ones appear here as we find them
        </span>
        <span className="gx" />
        <Button small icon="stop" onClick={onStop}>
          Stop here
        </Button>
      </div>
      <div className="tw2" aria-busy="true">
        <table className={`t2 ${pipeline}`}>
          <colgroup>
            <col style={{ width: 38 }} />
            {columns.map((column) => (
              <col key={column.id} style={{ width: `${column.width}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="cb" />
              </th>
              {columns.map((column) => (
                <th key={column.id} scope="col">
                  {column.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, KNOWN.length).map((item, row) => (
              <tr key={item.index}>
                <td>
                  <span className="cb" />
                </td>
                {columns.map((column, at) => (
                  <td key={column.id}>
                    {at < (KNOWN[row] ?? 0) ? (
                      <ListCell column={column.id} item={item} />
                    ) : (
                      <Bone width={`${60 + at * 5}%`} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {[0, 1, 2].map((row) => (
              <tr key={`new-${row}`}>
                <td />
                {columns.map((column, at) => (
                  <td key={column.id}>
                    <Bone width={`${70 - at * 6}%`} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
