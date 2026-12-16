import { API_MODE, type ApiMode } from "@/lib/api-client/mode";

export type DataEntity = "companies" | "people" | "founder" | "ask" | "meetPeople";

/** One flag per entity, so a screen can move to the real API on its own.
 * Unset follows NEXT_PUBLIC_API_MODE. Each flag must be read as a literal
 * process.env name for Next to inline it. */
const FLAGS: Record<DataEntity, string | undefined> = {
  companies: process.env.NEXT_PUBLIC_DATA_COMPANIES,
  people: process.env.NEXT_PUBLIC_DATA_PEOPLE,
  founder: process.env.NEXT_PUBLIC_DATA_FOUNDER,
  ask: process.env.NEXT_PUBLIC_DATA_ASK,
  meetPeople: process.env.NEXT_PUBLIC_DATA_MEET_PEOPLE,
};

export function dataSource(entity: DataEntity): ApiMode {
  const value = FLAGS[entity];
  return value === "mock" || value === "live" ? value : API_MODE;
}
