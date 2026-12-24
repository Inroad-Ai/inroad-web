/** Areas that can be switched off. Turn one on only when its real endpoints exist. */
export const FEATURES = {
  // Live through inroad-agents (/api/projects).
  projects: true,
  // Live through inroad-agents (/api/ask).
  askInroad: true,
  // Live through inroad-agents' Resume Tailor (/api/companies/{id}/tailor).
  tailor: true,
  prep: false,
  /** The short adaptive conversation in onboarding. The server flag INROAD_INTAKE_ENABLED
   * decides whether it answers; when it does not, the two fixed questions show. */
  intake: true,
  /** The optional helper step after the path. It has no backend yet. */
  helperStep: false,
} as const;

/** Journeys the API can create a goal for. */
const LIVE_JOURNEYS: readonly string[] = [
  "job_seeker",
  "founder",
  "explore",
  "meet_people",
  "general",
];

export const journeyAvailable = (id: string): boolean => LIVE_JOURNEYS.includes(id);
