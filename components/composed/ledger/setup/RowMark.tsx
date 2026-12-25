import { rowFacts } from "@/lib/ledger/setup-letters";
import { markOf } from "@/lib/ledger/setup-mark";
import type { PipelineKey } from "@/lib/ledger/types";

import { CompanyMark } from "../ui/CompanyMark";
import { Face } from "../ui/Face";

/** The picture of a result: a face for a person, a logo for a company. */
export function RowMark({
  pipeline,
  row,
  size,
}: {
  pipeline: PipelineKey;
  row: number;
  size: number;
}) {
  const { about } = rowFacts(pipeline, row);
  if (pipeline === "meet") return <Face name={about} size={size} />;
  return <CompanyMark index={markOf(pipeline, about)} size={size} />;
}
