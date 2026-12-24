import { isPipelineKey } from "@/lib/ledger/routes";

import type { SetupPageProps } from "./page-props";

export type PageSearch = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

export async function readSetupParams(search: PageSearch): Promise<SetupPageProps> {
  const { pipeline, state } = await search;
  const key = one(pipeline);
  return { pipeline: isPipelineKey(key) ? key : null, state: one(state) };
}
