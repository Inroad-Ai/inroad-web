import type { ReactNode } from "react";

import { ListTools } from "@/components/ui/ListTools";
import {
  EMAIL_LABEL,
  NO_PEOPLE_FILTERS,
  ROLE_LABEL,
  type EmailFilter,
  type PeopleFilters,
  type RoleFilter,
} from "@/lib/founder/people";

const MOST_PLACES = 40;

const optionsOf = (labels: Record<string, string>) =>
  Object.entries(labels).map(([id, label]) => ({ id, label }));

/** Search and filters over the people. */
export function PeopleTools({
  filters,
  onFilters,
  shown,
  campaigns,
  places,
  children,
}: {
  filters: PeopleFilters;
  onFilters: (next: PeopleFilters) => void;
  /** How many stay with the filters on. */
  shown: number;
  campaigns: { id: string; name: string }[];
  places: string[];
  children?: ReactNode;
}) {
  const set = (next: Partial<PeopleFilters>) => onFilters({ ...filters, ...next });
  const changed = JSON.stringify(filters) !== JSON.stringify(NO_PEOPLE_FILTERS);
  return (
    <ListTools
      find={{
        label: "Search by name, job or company",
        value: filters.query,
        onChange: (query) => set({ query }),
      }}
      filters={[
        {
          id: "role",
          label: "Role",
          value: filters.role,
          options: optionsOf(ROLE_LABEL),
          onChange: (id) => set({ role: id as RoleFilter }),
        },
        {
          id: "email",
          label: "Email",
          value: filters.email,
          options: optionsOf(EMAIL_LABEL),
          onChange: (id) => set({ email: id as EmailFilter }),
        },
        ...(campaigns.length > 1
          ? [
              {
                id: "campaign",
                label: "Campaign",
                value: filters.campaign,
                options: [
                  { id: "all", label: "Any campaign" },
                  ...campaigns.map(({ id, name }) => ({ id, label: name })),
                ],
                onChange: (id: string) => set({ campaign: id }),
              },
            ]
          : []),
        ...(places.length > 1
          ? [
              {
                id: "place",
                label: "Location",
                value: filters.place,
                options: [
                  { id: "all", label: "Any location" },
                  ...places.slice(0, MOST_PLACES).map((place) => ({ id: place, label: place })),
                ],
                onChange: (id: string) => set({ place: id }),
              },
            ]
          : []),
      ]}
      panel={{ result: `Show ${shown} ${shown === 1 ? "person" : "people"}` }}
      onClear={changed ? () => onFilters(NO_PEOPLE_FILTERS) : undefined}
    >
      {children}
    </ListTools>
  );
}
