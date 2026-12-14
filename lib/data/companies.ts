"use client";

import { useMemo } from "react";

import type { Company } from "@/lib/workspace/types";

import { dataSource } from "./flags";
import { loadCompanies, loadCompany } from "./live/companies";
import { mockCompanies } from "./mock/companies";
import type { DataState } from "./types";
import { useHasJobGoal } from "./goals";
import { useLive } from "./use-live";

export function useCompanies(): DataState<Company[]> {
  const source = dataSource("companies");
  const job = useHasJobGoal();
  const live = useLive(loadCompanies, "companies", source === "live" && job === true);
  const mock = useMemo<DataState<Company[]>>(
    () => ({ status: "ready", data: mockCompanies() }),
    [],
  );
  if (source === "mock") return mock;
  if (job === false) return { status: "ready", data: [] };
  return live.status === "ready" || live.status === "error" ? live : { status: "loading" };
}

/** One company with its research. Null data means no such company. */
export function useCompany(id: string): DataState<Company | null> {
  const source = dataSource("companies");
  const job = useHasJobGoal();
  const live = useLive(
    (token, signal) => loadCompany(id, token, signal),
    `company:${id}`,
    source === "live" && job === true,
  );
  const mock = useMemo<DataState<Company | null>>(
    () => ({ status: "ready", data: mockCompanies().find((c) => c.id === id) ?? null }),
    [id],
  );
  if (source === "mock") return mock;
  if (job === false) return { status: "ready", data: null };
  return live.status === "ready" || live.status === "error" ? live : { status: "loading" };
}
