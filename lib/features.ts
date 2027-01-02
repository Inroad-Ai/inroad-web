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
  /** The new design's Explore screens: market map, companies table, what
   * changed, questions and the brief. Off until those pages exist. The current
   * Explore screens stay until the new ones reach parity, and turning this flag
   * off brings them back. */
  exploreRedesign: false,
  /** Prices on the landing page. Turn on together with INROAD_BILLING_ENABLED in
   * inroad-api and the new terms and privacy pages: until then everything is free. */
  pricing: false,
} as const;

/** Journeys the API can create a goal for. */
const LIVE_JOURNEYS: readonly string[] = ["job_seeker", "founder", "explore", "meet_people"];

export const journeyAvailable = (id: string): boolean => LIVE_JOURNEYS.includes(id);
