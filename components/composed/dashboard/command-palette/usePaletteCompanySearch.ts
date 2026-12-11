"use client";

import { useMemo } from "react";

import { ALL_COMPANIES, ALL_PEOPLE } from "@/lib/workspace/fixtures";

const RESULT_LIMIT = 6;

export interface PaletteHit {
  id: string;
  group: "Companies" | "People";
  label: string;
  hint: string;
  href: string;
}

/** Companies and people from the mock workspace matching the query. */
export function usePaletteCompanySearch(query: string): { hits: PaletteHit[] } {
  return useMemo(() => {
    const term = query.trim().toLowerCase();
    const companies: PaletteHit[] = ALL_COMPANIES.map((c) => ({
      id: `company:${c.id}`,
      group: "Companies",
      label: c.name,
      hint: c.domain,
      href: `/companies/${c.id}`,
    }));
    const people: PaletteHit[] = ALL_PEOPLE.map((p) => ({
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
  }, [query]);
}
