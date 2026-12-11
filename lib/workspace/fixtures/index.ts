import type { Company, JourneyKey, Person } from "../types";
import { exploreCompanies, explorePeople } from "./explore";
import { founderCompanies, founderPeople } from "./founder";
import { helpersCompanies, helpersPeople } from "./helpers";
import { jobseekerCompanies, jobseekerPeople } from "./jobseeker";

export const ALL_COMPANIES: Company[] = [
  ...jobseekerCompanies,
  ...founderCompanies,
  ...exploreCompanies,
  ...helpersCompanies,
];
export const ALL_PEOPLE: Person[] = [
  ...jobseekerPeople,
  ...founderPeople,
  ...explorePeople,
  ...helpersPeople,
];

export const companyById = (id: string) => ALL_COMPANIES.find((c) => c.id === id);
export const personById = (id: string) => ALL_PEOPLE.find((p) => p.id === id);

/** The people suggested for a goal. Each journey draws on its own sample set. */
export function suggestedPeopleFor(journey: JourneyKey): Person[] {
  switch (journey) {
    case "job_seeker":
      return jobseekerPeople;
    case "founder":
      return founderPeople;
    case "explore":
      return explorePeople;
    case "meet_people":
      return [...helpersPeople, ...jobseekerPeople];
  }
}
