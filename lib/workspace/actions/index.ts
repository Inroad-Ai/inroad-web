import type { MockAction } from "../types";
import { exploreActions } from "./explore";
import { founderActions } from "./founder";
import { jobseekerActions } from "./jobseeker";
import { peopleActions } from "./people";

/** Scenario buttons shown in the mock panel. */
export const ALL_ACTIONS: MockAction[] = [
  ...jobseekerActions,
  ...founderActions,
  ...exploreActions,
  ...peopleActions,
];
