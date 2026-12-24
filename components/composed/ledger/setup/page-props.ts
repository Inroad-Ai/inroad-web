import type { PipelineKey } from "@/lib/ledger/types";

export interface SetupPageProps {
  /** From the address. Null when the address does not name one. */
  pipeline: PipelineKey | null;
  /** The state a reviewer asked for, or empty. */
  state: string;
}
