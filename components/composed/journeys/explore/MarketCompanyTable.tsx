"use client";

import type { ReactNode } from "react";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable, type DataColumn, type DataRow } from "@/components/ui/DataTable";
import type { ExploreCompany } from "@/lib/data/explore";
import { foundedLabel, moneyLabel, teamSizeLabel } from "@/lib/explore/company-facts";

import { UnknownFact } from "./UnknownFact";
import { WatchSwitch } from "./WatchSwitch";

const COLUMNS: DataColumn[] = [
  { key: "name", label: "Company" },
  { key: "part", label: "Part", className: "max-lg:hidden" },
  { key: "does", label: "What it does", className: "max-xl:hidden" },
  { key: "since", label: "Since" },
  { key: "team", label: "Team", className: "max-md:hidden" },
  { key: "money", label: "Money" },
  { key: "watch", label: "Watch" },
];

export function MarketCompanyTable({
  companies,
  slug,
  year,
  onOpen,
  empty,
}: {
  companies: readonly ExploreCompany[];
  slug: string;
  year: number;
  onOpen: (company: ExploreCompany) => void;
  empty: ReactNode;
}) {
  const rows: DataRow[] = companies.map((c) => ({
    id: c.key,
    onOpen: () => onOpen(c),
    cells: {
      name: (
        <span className="flex items-center gap-3">
          <CompanyLogo logoUrl={null} seed={c.name} size="xs" />
          <span className="font-sans-semibold text-ink">{c.name}</span>
        </span>
      ),
      part: c.subIndustry ?? <UnknownFact />,
      does: <span className="text-ink-muted">{c.oneLine}</span>,
      since: foundedLabel(c.foundedYear) ?? <UnknownFact />,
      team: teamSizeLabel(c.teamSize) ?? <UnknownFact />,
      money: moneyLabel(c.latestFunding, year) ?? <UnknownFact />,
      watch: <WatchSwitch company={c} slug={slug} />,
    },
  }));
  return <DataTable columns={COLUMNS} rows={rows} empty={empty} />;
}
