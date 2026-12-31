/** The numbers in the founder's side menu and pipeline card. */

import type { FounderContact, FounderRun } from "@/lib/api-client/client";

import type { FounderCallSummary } from "./calls-api";
import { BOARD_COLUMNS, COLUMN_LABEL } from "./deals";
import { contactStage, reachedByCompany } from "./outcomes";

/** The design's aim for a new pipeline. */
export const FIRST_CUSTOMERS = 10;

export interface FounderMenuCounts {
  companies: number;
  /** Emails written and waiting to be read. */
  emails: number;
  deals: { label: string; count: number }[];
  progress: string;
  /** Companies that said yes. */
  customers: number;
}

export function founderMenuCounts(
  run: Pick<FounderRun, "customers"> | null,
  contacts: FounderContact[],
  productId: string,
  calls: FounderCallSummary[] = [],
): FounderMenuCounts {
  const own = contacts.filter((c) => c.product_id === productId);
  const count = (...statuses: FounderContact["status"][]) =>
    own.filter((c) => statuses.includes(c.status)).length;
  const companies = run?.customers?.length ?? 0;
  const byPerson = new Map(calls.map((call) => [call.person_id, call]));
  const stages = own.map((contact) => contactStage(contact, byPerson));
  const reached = [...reachedByCompany(own, calls, productId).values()];
  const customers = reached.filter((each) => each === "customer").length;
  const booked = reached.length - customers;
  const answered = count("replied");
  const found = `${companies} ${companies === 1 ? "company" : "companies"} found`;
  return {
    companies,
    emails: count("draft"),
    deals: BOARD_COLUMNS.map(({ id }) => ({
      label: COLUMN_LABEL[id],
      count: stages.filter((stage) => stage === id).length,
    })),
    progress: progressLine(companies ? found : "", { customers, booked, answered }),
    customers,
  };
}

function progressLine(
  found: string,
  { customers, booked, answered }: { customers: number; booked: number; answered: number },
): string {
  if (customers) {
    if (customers <= FIRST_CUSTOMERS) return `${customers} of ${FIRST_CUSTOMERS} customers`;
    return `${customers} customers`;
  }
  if (!found) return "Started today";
  if (booked) return `${found}, ${booked} ${booked === 1 ? "call" : "calls"} booked`;
  return answered ? `${found}, ${answered} answered` : found;
}

/** Steps 0 to 4 for each bar, against the tallest. */
export function barHeights(counts: number[]): number[] {
  const most = Math.max(1, ...counts);
  return counts.map((count) => Math.ceil((count / most) * 4));
}
