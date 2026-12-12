import { OPPORTUNITIES_LEFT_OUT } from "@/lib/workspace/fixtures/jobseeker";

import type { MatchSummary } from "../types";

export const mockMatch = (): MatchSummary => ({
  state: "done",
  checked: null,
  leftOut: OPPORTUNITIES_LEFT_OUT.map((o) => ({ name: o.name, count: null, why: o.why })),
  suggestions: [],
  nudges: [],
  notes: [],
});
