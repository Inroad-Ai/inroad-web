import type { FounderRun } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { startReason } from "@/lib/founder/companies";
import { companyKey } from "@/lib/founder/customers";
import type { Lead } from "@/lib/founder/leads";
import { liveCustomerHref } from "@/lib/founder/live";
import { isPotential } from "@/lib/founder/match";

import { CompanyCard } from "../shared/CompanyCard";
import { NextStepButton } from "../shared/NextStepButton";
import { all, Arriving, BuildSection, Waiting } from "./BuildSection";

const COMPANIES = 6;
// The ones a founder should write to first are marked; marking them all marks none.
const TO_START = 3;

/** The companies a search found. Once it ends, the best buyer leads, with why. */
export function CompaniesFound({
  target,
  run,
  leads,
  searching,
}: {
  target: ProductRef;
  run: FounderRun | null;
  /** In the order to show them. */
  leads: Lead[];
  searching: boolean;
}) {
  // While a search runs a better one can still come, and the first card would keep changing.
  const best = !searching && leads[0] && isPotential(leads[0]) ? leads[0] : null;
  const rest = (best ? leads.slice(1) : leads).slice(0, best ? COMPANIES - 2 : COMPANIES);
  const marked = best ? TO_START - 1 : TO_START;
  const card = (each: FounderRun, lead: Lead, highlight: boolean, main = false) => (
    <CompanyCard
      key={companyKey(lead.customer)}
      customer={lead.customer}
      href={liveCustomerHref(each, lead.customer)}
      highlight={highlight}
      action={
        <NextStepButton
          target={target}
          runId={each.run_id}
          customer={lead.customer}
          contact={lead.contact}
          main={main}
        />
      }
    />
  );
  return (
    <BuildSection
      id="companies"
      title={
        best
          ? `Start with ${best.customer.name}`
          : leads.length
            ? `${leads.length} ${leads.length === 1 ? "company" : "companies"} ${searching ? "so far" : "found, best first"}`
            : "Companies that could buy"
      }
      sub={
        best
          ? startReason(best)
          : leads.length
            ? undefined
            : "They show here one by one, each with a reason."
      }
      href="/companies"
      action={leads.length ? all(leads.length, "company", "companies") : undefined}
    >
      {run && leads.length ? (
        <div className="grid grid-cols-1 gap-3">
          {best ? card(run, best, true, true) : null}
          {best && rest.length ? (
            <h4 className="mt-3 text-base font-sans-semibold text-ink">Next best</h4>
          ) : null}
          {rest.length ? (
            <Arriving>
              {rest.map((lead, index) => card(run, lead, index < marked && isPotential(lead)))}
            </Arriving>
          ) : null}
        </div>
      ) : (
        <Waiting />
      )}
    </BuildSection>
  );
}
