"use client";

import { useMemo } from "react";

import { useCompanies } from "@/lib/data/companies";
import { usePeople } from "@/lib/data/people";

const RESULT_LIMIT = 6;

export interface PaletteHit {
  id: string;
  group: "Companies" | "People";
  label: string;
  hint: string;
  href: string;
}

/** The person's own companies and people matching the query: live rows in live mode. */
export function usePaletteCompanySearch(query: string): { hits: PaletteHit[] } {
  const companyRows = useCompanies();
  const peopleRows = usePeople();
  const allCompanies = companyRows.status === "ready" ? companyRows.data : null;
  const allPeople = peopleRows.status === "ready" ? peopleRows.data : null;
  return useMemo(() => {
    const term = query.trim().toLowerCase();
    const companies: PaletteHit[] = (allCompanies ?? []).map((c) => ({
      id: `company:${c.id}`,
      group: "Companies",
      label: c.name,
      hint: c.domain,
      href: `/companies/${c.id}`,
    }));
    const people: PaletteHit[] = (allPeople ?? []).map((p) => ({
      id: `person:${p.id}`,
      group: "People",
      label: p.name,
      hint: p.headline,
      href: `/contacts/${p.id}`,
    }));
    const all = [...companies, ...people];
    const hits = term
      ? all.filter((h) => `${h.label} ${h.hint}`.toLowerCase().includes(term))
      : all.slice(0, 0);
    return { hits: hits.slice(0, RESULT_LIMIT) };
  }, [query, allCompanies, allPeople]);
}
