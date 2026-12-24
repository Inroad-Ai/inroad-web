"use client";

import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";

import { DATA, EXTRAS, INFO } from "@/lib/ledger/data";
import type { Extras, PipelineData, PipelineInfo, PipelineKey } from "@/lib/ledger/types";

interface PipelineValue {
  pipeline: PipelineKey;
  info: PipelineInfo;
  /** The data as it ships. Use useWork for anything the person can change. */
  data: PipelineData;
  extras: Extras;
}

const PipelineContext = createContext<PipelineValue | null>(null);

export function PipelineProvider({
  pipeline,
  children,
}: {
  pipeline: PipelineKey;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ pipeline, info: INFO[pipeline], data: DATA[pipeline], extras: EXTRAS[pipeline] }),
    [pipeline],
  );
  return <PipelineContext value={value}>{children}</PipelineContext>;
}

export function usePipeline(): PipelineValue {
  const value = useContext(PipelineContext);
  if (!value) throw new Error("usePipeline needs a PipelineProvider above it");
  return value;
}
