import { MOCK_MODE } from "@/lib/mock/config";

/** Areas with no backend yet. They stay in the code and are hidden in the beta;
 * turn one on only when its real endpoints exist. */
export const FEATURES = {
  projects: false,
  askInroad: false,
  tailor: false,
  prep: false,
  /** The optional helper step after the path. It has no backend yet. */
  helperStep: false,
} as const;

/** Journeys the API can create a goal for. */
const LIVE_JOURNEYS: readonly string[] = ["job_seeker", "founder", "explore", "meet_people"];

export const journeyAvailable = (id: string): boolean => MOCK_MODE || LIVE_JOURNEYS.includes(id);
