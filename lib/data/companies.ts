"use client";

import { useMemo } from "react";

import type { Company } from "@/lib/workspace/types";

import { dataSource } from "./flags";
import { mockCompanies } from "./mock/companies";
import type { DataState } from "./types";

const LIVE_NOT_WIRED = "Companies are not connected to the live API yet.";

export function useCompanies(): DataState<Company[]> {
  const source = dataSource("companies");
  return useMemo<DataState<Company[]>>(
    () =>
      source === "mock"
        ? { status: "ready", data: mockCompanies() }
        : { status: "error", message: LIVE_NOT_WIRED },
    [source],
  );
}
