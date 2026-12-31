import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  EMAIL_LABEL,
  NO_PEOPLE_FILTERS,
  ROLE_LABEL,
  type EmailFilter,
  type PeopleFilters,
  type RoleFilter,
} from "@/lib/founder/people";

const MOST_PLACES = 40;

/** Search and filters over the people. */
export function PeopleTools({
  filters,
  onFilters,
  campaigns,
  places,
}: {
  filters: PeopleFilters;
  onFilters: (next: PeopleFilters) => void;
  campaigns: { id: string; name: string }[];
  places: string[];
}) {
  const set = (next: Partial<PeopleFilters>) => onFilters({ ...filters, ...next });
  const changed = JSON.stringify(filters) !== JSON.stringify(NO_PEOPLE_FILTERS);
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
      <Input
        type="search"
        className="max-sm:col-span-2 sm:max-w-xs"
        aria-label="Search people"
        placeholder="Search by name, job or company"
        value={filters.query}
        onChange={(event) => set({ query: event.target.value })}
      />
      <Select
        className="sm:max-w-44"
        aria-label="Role"
        value={filters.role}
        onChange={(event) => set({ role: event.target.value as RoleFilter })}
      >
        {Object.entries(ROLE_LABEL).map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </Select>
      <Select
        className="sm:max-w-44"
        aria-label="Email"
        value={filters.email}
        onChange={(event) => set({ email: event.target.value as EmailFilter })}
      >
        {Object.entries(EMAIL_LABEL).map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </Select>
      {campaigns.length > 1 ? (
        <Select
          className="sm:max-w-44"
          aria-label="Campaign"
          value={filters.campaign}
          onChange={(event) => set({ campaign: event.target.value })}
        >
          <option value="all">Any campaign</option>
          {campaigns.map((campaign) => (
            <option key={campaign.id} value={campaign.id}>
              {campaign.name}
            </option>
          ))}
        </Select>
      ) : null}
      {places.length > 1 ? (
        <Select
          className="sm:max-w-44"
          aria-label="Location"
          value={filters.place}
          onChange={(event) => set({ place: event.target.value })}
        >
          <option value="all">Any location</option>
          {places.slice(0, MOST_PLACES).map((place) => (
            <option key={place} value={place}>
              {place}
            </option>
          ))}
        </Select>
      ) : null}
      {changed ? (
        <Button size="sm" variant="ghost" onClick={() => onFilters(NO_PEOPLE_FILTERS)}>
          Clear
        </Button>
      ) : null}
    </div>
  );
}
