"use client";

import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";

import { DATA, EXTRAS, INFO } from "@/lib/ledger/data";
import { settingsStores } from "@/lib/ledger/settings-store";
import type { Extras, PipelineData, PipelineInfo, PipelineKey } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";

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
  const { name } = useStore(settingsStores.of(pipeline));
  const value = useMemo(
    () => ({
      pipeline,
      info: {
        ...INFO[pipeline],
        person: name,
        firstName: name.trim().split(" ")[0] || INFO[pipeline].firstName,
      },
      data: DATA[pipeline],
      extras: EXTRAS[pipeline],
    }),
    [pipeline, name],
  );
  return <PipelineContext value={value}>{children}</PipelineContext>;
}

export function usePipeline(): PipelineValue {
  const value = useContext(PipelineContext);
  if (!value) throw new Error("usePipeline needs a PipelineProvider above it");
  return value;
}
