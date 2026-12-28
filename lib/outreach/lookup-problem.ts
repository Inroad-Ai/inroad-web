import { ApiError } from "@/lib/api-client/client";

export interface LookupProblem {
  text: string;
  /** The person can fix it by connecting an email finder of their own. */
  connect: boolean;
}

const CONNECT_CODES = new Set(["no_enrichment_provider_connected", "provider_out_of_credit"]);

/** Why looking up an email did not work, in words the person can act on. */
export function lookupProblem(caught: unknown): LookupProblem {
  if (!(caught instanceof ApiError)) {
    return {
      text: "We could not reach the email finder. Check your connection and try again.",
      connect: false,
    };
  }
  if (caught.code === "no_enrichment_provider_connected") {
    return { text: "No email finder is connected yet, so we could not look.", connect: true };
  }
  return { text: caught.message, connect: CONNECT_CODES.has(caught.code ?? "") };
}

export const NO_EMAIL_FOUND: LookupProblem = {
  text: "Your email finder has no address for them.",
  connect: false,
};
