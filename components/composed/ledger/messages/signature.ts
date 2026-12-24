import type { PipelineInfo } from "@/lib/ledger/types";

const COMPANY = "Fernlight";

/** The name under every message. A seller also says for which company. */
export const signatureOf = (info: PipelineInfo) =>
  info.key === "find" ? `${info.person}, ${COMPANY}` : info.person;
