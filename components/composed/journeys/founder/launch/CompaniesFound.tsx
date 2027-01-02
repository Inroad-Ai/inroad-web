import Link from "next/link";

import { ResultCard } from "@/components/composed/live-search/ResultCard";
import {
  all,
  Arriving,
  FULL_CARDS,
  ResultSection,
} from "@/components/composed/live-search/ResultSection";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { FounderRun } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { companyKey, domainOf } from "@/lib/founder/customers";
import { fundingLine, logoOf, peopleOf } from "@/lib/founder/facts";
import { FIT_LABEL, ratingOf, rulesLine } from "@/lib/founder/fit";
import type { Lead } from "@/lib/founder/leads";
import { isChecking, liveCustomerHref } from "@/lib/founder/live";
import { counted } from "@/lib/explore/lists";

import { FIT_TONE } from "../fit/FitBadge";
import { factLine } from "../shared/CompanyCard";
import { NextStepButton } from "../shared/NextStepButton";

function CompanyFound({ target, run, lead }: { target: ProductRef; run: FounderRun; lead: Lead }) {
  const { customer, contact } = lead;
  const rating = ratingOf(customer);
  const people = peopleOf(customer).length;
  const rules = rulesLine(customer);
  const fits = (customer.checks ?? []).some((check) => check.result === "pass");
  return (
    <ResultCard
      lead={<CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="md" />}
      title={
        <Link
          href={liveCustomerHref(run, customer)}
          scroll={false}
          className="underline-offset-4 hover:underline"
        >
          {customer.name}
        </Link>
      }
      sub={factLine(customer).join(" · ")}
      badge={rating ? { label: FIT_LABEL[rating], tone: FIT_TONE[rating] } : null}
      checking={isChecking(customer)}
      line={customer.why}
      reason={(fits && rules) || fundingLine(customer)}
      warning={fits ? null : rules}
      note={people ? `${counted(people, "person", "people")} found` : null}
      action={
        <NextStepButton target={target} runId={run.run_id} customer={customer} contact={contact} />
      }
    />
  );
}

/** The companies a search found: while it runs in the order they came, then best first. */
export function CompaniesFound({
  target,
  run,
  leads,
  searching,
}: {
  target: ProductRef;
  run: FounderRun;
  /** In the order to show them. */
  leads: Lead[];
  searching: boolean;
}) {
  const count = leads.length;
  const title = counted(count, "company", "companies");
  return (
    <ResultSection
      id="companies"
      title={count ? `${title}${searching ? " so far" : ", best first"}` : "Companies"}
      sub={
        searching
          ? "In the order we find them. The best one goes first at the end."
          : "Each one has a reason to buy from you now."
      }
      href="/companies"
      action={count > (searching ? FULL_CARDS : 0) ? all(count, "company", "companies") : undefined}
    >
      <Arriving places={searching ? FULL_CARDS : 0}>
        {leads.slice(0, FULL_CARDS).map((lead) => (
          <CompanyFound key={companyKey(lead.customer)} target={target} run={run} lead={lead} />
        ))}
      </Arriving>
    </ResultSection>
  );
}
