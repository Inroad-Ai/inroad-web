import type { Company, Person } from "../types";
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
