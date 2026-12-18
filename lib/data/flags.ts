import { API_MODE, type ApiMode } from "@/lib/api-client/mode";

export type DataEntity = "companies" | "people" | "founder" | "ask" | "meetPeople" | "explore";

/** One flag per entity, so a screen can move to the real API on its own.
 * Unset follows NEXT_PUBLIC_API_MODE. Each flag must be read as a literal
 * process.env name for Next to inline it. */
const FLAGS: Record<DataEntity, string | undefined> = {
  companies: process.env.NEXT_PUBLIC_DATA_COMPANIES,
  people: process.env.NEXT_PUBLIC_DATA_PEOPLE,
  founder: process.env.NEXT_PUBLIC_DATA_FOUNDER,
  ask: process.env.NEXT_PUBLIC_DATA_ASK,
  meetPeople: process.env.NEXT_PUBLIC_DATA_MEET_PEOPLE,
  explore: process.env.NEXT_PUBLIC_DATA_EXPLORE,
};

export function dataSource(entity: DataEntity): ApiMode {
  const value = FLAGS[entity];
  return value === "mock" || value === "live" ? value : API_MODE;
}

/** Explore opens on sample data in mock mode, and against the API only when
 * NEXT_PUBLIC_DATA_EXPLORE is set: production keeps "not open yet" until the
 * API holds a copied industry. Kept here, outside a client module, because
 * the route pages that read it are server components. */
export const EXPLORE_OPEN =
  API_MODE === "mock" ||
  process.env.NEXT_PUBLIC_DATA_EXPLORE === "live" ||
  process.env.NEXT_PUBLIC_DATA_EXPLORE === "mock";
