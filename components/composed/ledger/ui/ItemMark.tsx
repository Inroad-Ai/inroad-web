"use client";

import { markIndex } from "@/lib/ledger/mark";

import { usePipeline } from "../shell/PipelineContext";

import { CompanyMark } from "./CompanyMark";
import { Face } from "./Face";

/** A face in Meet people, a company logo everywhere else. Finds the logo by name. */
export function ItemMark({ name, size = 22 }: { name: string; size?: number }) {
  const { pipeline } = usePipeline();
  if (pipeline === "meet") return <Face name={name} size={size} />;
  return <CompanyMark index={markIndex(pipeline, name)} size={size} />;
}
