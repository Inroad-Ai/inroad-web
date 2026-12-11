import {
  JS_KEYS,
  SAVED_SEED,
  STAGE_SEED,
  moveStage,
  type NewRole,
  type StageMap,
} from "../jobseeker-state";
import { readUser, writeUser } from "../store";
import type { MockAction } from "../types";

const stages = () => readUser<StageMap | null>(JS_KEYS.stages, null) ?? STAGE_SEED;

/** Scenario buttons for the mock panel. */
export const jobseekerActions: MockAction[] = [
  {
    id: "js-new-role-ledgerline",
    label: "New role appears at Ledgerline",
    hint: "Adds a verified Staff Backend Engineer opening, posted today.",
    run: () => {
      const existing = readUser<NewRole[]>(JS_KEYS.newRoles, []);
      if (existing.some((n) => n.role.id === "lg-new")) return;
      writeUser<NewRole[]>(JS_KEYS.newRoles, [
        {
          companyId: "ledgerline",
          role: {
            id: "lg-new",
            title: "Staff Backend Engineer, Ingestion",
            where: "Berlin or remote EU",
            postedDaysAgo: 0,
            evidence: "Careers page, read today",
            fit: 79,
            evidenceKind: "careers",
          },
        },
        ...existing,
      ]);
    },
  },
  {
    id: "js-outreach-northwind",
    label: "Mark outreach sent for Northwind",
    hint: "Moves Northwind Labs to Contacted in Stages.",
    run: () => writeUser(JS_KEYS.stages, moveStage(stages(), "northwind-labs", "Contacted")),
  },
  {
    id: "js-reply-northwind",
    label: "Northwind replies asking for a call",
    hint: "Moves Northwind Labs to Responded. Interview prep opens from there.",
    run: () => writeUser(JS_KEYS.stages, moveStage(stages(), "northwind-labs", "Responded")),
  },
  {
    id: "js-interview-ledgerline",
    label: "Ledgerline moves to Interviewing",
    hint: "Moves Ledgerline to Interviewing so Prep applies.",
    run: () => writeUser(JS_KEYS.stages, moveStage(stages(), "ledgerline", "Interviewing")),
  },
  {
    id: "js-reset",
    label: "Reset job seeker data",
    hint: "Clears saved, skipped, stages and added roles.",
    run: () => {
      writeUser(JS_KEYS.stages, STAGE_SEED);
      writeUser(JS_KEYS.saved, SAVED_SEED);
      writeUser(JS_KEYS.skipped, []);
      writeUser(JS_KEYS.ratings, {});
      writeUser(JS_KEYS.newRoles, []);
    },
  },
];
