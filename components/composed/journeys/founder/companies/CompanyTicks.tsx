import { TickGroup } from "@/components/ui/TickGroup";
import { leadEmailGroup, type CompanyFilters, type CompanyLead } from "@/lib/founder/companies";
import { EMAIL_GROUPS } from "@/lib/founder/emails";
import { failsACheck, FIT_LABEL, FIT_RATINGS, ratingOf, type FitRating } from "@/lib/founder/fit";
import { SIZE_BANDS, SIZE_LABEL, sizeBand } from "@/lib/founder/size";

/** Keeps the unticked ones. */
const ticked = <T,>(hidden: T[], id: T, on: boolean): T[] =>
  on ? hidden.filter((each) => each !== id) : [...hidden, id];

/** The ticks in the companies' filter panel: take one away to see the list get shorter. Company
 * size is left out when no company gives one. */
export function CompanyTicks({
  leads,
  filters,
  onFilters,
}: {
  leads: CompanyLead[];
  filters: CompanyFilters;
  onFilters: (next: CompanyFilters) => void;
}) {
  const { hidden, hiddenFit, hiddenSize, noFails } = filters;
  const bands = leads.map((lead) => sizeBand(lead.customer.staff));
  const total = leads.length;
  const count = (test: (lead: CompanyLead) => boolean) => leads.filter(test).length;
  return (
    <>
      <TickGroup
        label="Match"
        total={total}
        options={FIT_RATINGS.map((rating) => ({
          id: rating,
          label: FIT_LABEL[rating],
          checked: !hiddenFit.includes(rating),
          count: count((lead) => ratingOf(lead.customer) === rating),
        }))}
        onChange={(id, on) =>
          onFilters({ ...filters, hiddenFit: ticked(hiddenFit, id as FitRating, on) })
        }
      />
      <TickGroup
        label="Your rules"
        total={total}
        options={[
          {
            id: "clean",
            label: "Only ones that break none",
            checked: noFails,
            count: count((lead) => !failsACheck(lead.customer)),
          },
        ]}
        onChange={(_, on) => onFilters({ ...filters, noFails: on })}
      />
      <TickGroup
        label="Email"
        total={total}
        options={EMAIL_GROUPS.map((group) => ({
          id: group.id,
          label: group.label,
          checked: !hidden.includes(group.id),
          count: count((lead) => leadEmailGroup(lead) === group.id),
        }))}
        onChange={(id, on) =>
          onFilters({ ...filters, hidden: ticked(hidden, id as (typeof hidden)[number], on) })
        }
      />
      {bands.some((band) => band !== "unknown") ? (
        <TickGroup
          label="Company size"
          total={total}
          note="Sizes are estimates made during the search."
          options={SIZE_BANDS.map((band) => ({
            id: band,
            label: SIZE_LABEL[band],
            checked: !hiddenSize.includes(band),
            count: bands.filter((each) => each === band).length,
          }))}
          onChange={(id, on) =>
            onFilters({
              ...filters,
              hiddenSize: ticked(hiddenSize, id as (typeof hiddenSize)[number], on),
            })
          }
        />
      ) : null}
    </>
  );
}
