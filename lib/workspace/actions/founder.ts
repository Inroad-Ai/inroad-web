import {
  CHANGES_INITIAL,
  CHANGES_KEY,
  COMPETITORS_KEY,
  PRODUCT_INITIAL,
  PRODUCT_KEY,
  PROJECT_INITIAL,
  PROJECT_KEY,
  STATUS_INITIAL,
  STATUS_KEY,
  WATCH_KEY,
  type ClinicStatus,
  type CompetitorChange,
} from "../fixtures/founder";
import { readUser, writeUser } from "../store";
import type { MockAction } from "../types";

function setStatus(id: string, status: ClinicStatus) {
  writeUser(STATUS_KEY, { ...readUser(STATUS_KEY, STATUS_INITIAL), [id]: status });
}

function addChange(change: CompetitorChange) {
  const current = readUser<CompetitorChange[]>(CHANGES_KEY, CHANGES_INITIAL);
  writeUser(CHANGES_KEY, [change, ...current.filter((c) => c.id !== change.id)]);
}

/** Scenario buttons for the mock panel. */
export const founderActions: MockAction[] = [
  {
    id: "founder-clinicflow-pricing",
    label: "ClinicFlow changes pricing",
    hint: "Adds a new change to Competitors: Starter drops to AED 39.",
    run: () =>
      addChange({
        id: "cf-price-2",
        companyId: "clinicflow",
        daysAgo: 0,
        what: "ClinicFlow changed its pricing page again",
        before: "Starter AED 49 per month",
        after: "Starter AED 39 per month, Pro unchanged at AED 129",
        source: "public",
        sourceName: "clinicflow.test/pricing",
      }),
  },
  {
    id: "founder-palm-ortho-replies",
    label: "Palm Ortho replies",
    hint: "Moves Palm Ortho to Replied in Customers.",
    run: () => setStatus("palm-ortho", "Replied"),
  },
  {
    id: "founder-find-buyer",
    label: "Buyer found at Al Barsha Dental Care",
    hint: "Moves Al Barsha Dental Care from Find buyer to Researched.",
    run: () => setStatus("al-barsha-dental-care", "Researched"),
  },
  {
    id: "founder-reset",
    label: "Reset founder data",
    hint: "Restores clinics, competitor changes, product and project to the start.",
    run: () => {
      writeUser(STATUS_KEY, STATUS_INITIAL);
      writeUser(CHANGES_KEY, CHANGES_INITIAL);
      writeUser(PRODUCT_KEY, PRODUCT_INITIAL);
      writeUser(PROJECT_KEY, PROJECT_INITIAL);
      writeUser(COMPETITORS_KEY, []);
      writeUser(WATCH_KEY, false);
    },
  },
];
