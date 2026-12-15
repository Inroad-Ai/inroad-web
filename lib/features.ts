import { MOCK_MODE } from "@/lib/mock/config";

/** Areas with no backend yet. They stay in the code and are hidden in the beta;
 * turn one on only when its real endpoints exist. */
export const FEATURES = {
  // Live through inroad-agents (/api/projects); mock mode keeps the simulated timeline.
  projects: true,
  // Live through inroad-agents (/api/ask); mock mode keeps the sample answers.
  askInroad: true,
  // Live through inroad-agents' Resume Tailor (/api/companies/{id}/tailor).
  tailor: true,
  prep: false,
} as const;

/** Journeys the API runs. The others only exist in mock mode until they have one. */
const LIVE_JOURNEYS: readonly string[] = ["job_seeker", "founder"];

export const journeyAvailable = (id: string): boolean => MOCK_MODE || LIVE_JOURNEYS.includes(id);
