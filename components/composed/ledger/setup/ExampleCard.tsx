import { INFO } from "@/lib/ledger/data";
import type { PipelineKey } from "@/lib/ledger/types";

import { Chip } from "../ui/Chip";
import { CompanyMark } from "../ui/CompanyMark";
import { Face } from "../ui/Face";

function lineOf(pipeline: PipelineKey, cells: string[]) {
  const [, second = "", third = "", fourth = "", fifth = ""] = cells;
  if (pipeline === "find") return { why: second, chip: <Chip>{third}</Chip> };
  if (pipeline === "job")
    return {
      why: `${second}. ${third}`,
      chip: <Chip tone="gr">{fourth === "Nothing" ? "Fits" : fourth}</Chip>,
    };
  if (pipeline === "meet") return { why: third, chip: <Chip>{fifth}</Chip> };
  return { why: third, chip: <Chip tone="no">{second}</Chip> };
}

/** What a pipeline gives you, shown with three example results and a written message. */
export function ExampleCard({ pipeline, small }: { pipeline: PipelineKey; small?: boolean }) {
  const { name, example, rows, draft, draftWord } = INFO[pipeline];
  return (
    <div className="ex">
      <div className="exh">
        <Chip tone="no">Example</Chip>
        <b>{name}</b>
      </div>
      {small ? null : <p className="exq">“{example}”</p>}
      <ul className="exr">
        {rows.slice(0, 3).map((cells, index) => {
          const { why, chip } = lineOf(pipeline, cells);
          return (
            <li key={index}>
              {pipeline === "meet" ? (
                <Face name={cells[0] ?? ""} size={26} />
              ) : (
                <CompanyMark index={index} size={26} />
              )}
              <div>
                <b>{cells[0]}</b>
                <small>{why}</small>
              </div>
              {chip}
            </li>
          );
        })}
      </ul>
      <div className="exm">
        <small>First {draftWord}, already written</small>
        <p>
          {draft.greeting} {draft.short.map((entry) => entry.text).join(" ")}
        </p>
      </div>
    </div>
  );
}
