"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Drawer } from "@/components/ui/Drawer";
import { IconButton } from "@/components/ui/IconButton";
import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { showingRecord } from "@/lib/ask/open-record";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { FEATURES } from "@/lib/features";
import { usesCompetitors } from "@/lib/founder/competitors";
import { domainOf, findCustomer, positionOf, typeNamer, webLink } from "@/lib/founder/customers";
import { foundWho, logoOf } from "@/lib/founder/facts";
import { ratingOf, rulesLine } from "@/lib/founder/fit";
import { isChecking, liveCustomerHref } from "@/lib/founder/live";
import { contactFor, statusLabel } from "@/lib/founder/outreach";

import { CheckingFound, Checking } from "./CheckingRow";
import { Competitors, Facts, History, People, Quotes, Section } from "../companies/CompanySections";
import { CheckList } from "../fit/CheckList";
import { FitBadge } from "../fit/FitBadge";
import { factLine } from "../shared/CompanyCard";
import { NextStepButton } from "../shared/NextStepButton";
import { SocialLinks } from "../shared/SocialLinks";
import { NotAFitCompany } from "./NotAFitCompany";
import { SearchGate, type FinishedSearch } from "./SearchGate";

function Replaced() {
  return (
    <div className="p-5">
      <EmptyBlock
        title="Your list changed after a newer search."
        action={
          <Button href="/companies" size="sm" variant="quiet">
            Back to companies
          </Button>
        }
      >
        Open the company again from your Companies page.
      </EmptyBlock>
    </div>
  );
}

export function CustomerView({
  target,
  run,
  product,
  moving,
  listRunId,
  rank,
}: FinishedSearch & { rank: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const ask = useAsk();
  const contacts = useFounderContacts(target.goalId);
  const customer = findCustomer(run, rank, params.get("run"), params.get("company"));
  const contact =
    customer !== "replaced" && contacts.status === "ready"
      ? contactFor(contacts.data, target.productId, customer)
      : null;
  // So a question typed into Ask about "this one" means the person at this company.
  const personId = contact?.person_id ?? null;
  useEffect(() => showingRecord(personId), [personId]);
  if (customer === "replaced") return <Replaced />;

  const { place, total, previous, next } = positionOf(run, customer);
  const typeName = typeNamer(product.customer_types)(customer.customer_type);
  const site = webLink(customer.url);
  const checking = isChecking(customer);
  const uses = checking ? [] : usesCompetitors(customer, run.competitors ?? []);
  const rating = ratingOf(customer);
  const open = (to: FounderCustomer) =>
    router.push(liveCustomerHref(run, to, moving), { scroll: false });
  const close = () => router.push("/companies", { scroll: false });

  const facts = factLine(customer);
  const rules = rulesLine(customer);
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
        <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-lg font-sans-semibold leading-snug text-ink">
            {customer.name}
          </h2>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
            {facts.length ? <span>{facts.join(" · ")}</span> : null}
            {site ? (
              <TextLink href={site} external>
                {domainOf(customer)}
              </TextLink>
            ) : null}
            <SocialLinks links={customer.facts?.links} name={customer.name} />
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="mr-1 text-xs tabular-nums text-ink-muted max-sm:hidden">
            {place} of {total}
          </span>
          <IconButton
            label="Previous company"
            disabled={!previous}
            onClick={() => previous && open(previous)}
          >
            <span aria-hidden className="rotate-180">
              <Ic n="chev" size="s" />
            </span>
          </IconButton>
          <IconButton label="Next company" disabled={!next} onClick={() => next && open(next)}>
            <Ic n="chev" size="s" />
          </IconButton>
          <IconButton label="Close" onClick={close}>
            <Ic n="x" size="s" />
          </IconButton>
        </div>
      </header>

      <div className="grid flex-1 auto-rows-max grid-cols-1 content-start gap-6 overflow-y-auto overscroll-contain p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid min-w-0 content-start gap-6">
          {checking ? (
            <div role="status" className="space-y-1">
              <Checking />
              <CheckingFound customer={customer} />
            </div>
          ) : (
            <>
              <section className="rounded-card border border-accent-line bg-gradient-to-b from-surface to-accent-subtle p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-sans-semibold text-accent-hover">Why now</h3>
                  {rating ? <FitBadge rating={rating} /> : null}
                </div>
                <p className="mt-1 text-base text-ink">{customer.why || "No reason read yet"}</p>
                {contact && contact.status !== "none" ? (
                  <p className="mt-3">
                    <Badge>{statusLabel(contact.status)}</Badge>
                  </p>
                ) : null}
              </section>
              <Section title="In their own words">
                <Quotes customer={customer} />
              </Section>
              <Section title={rules || "Your rules"}>
                <CheckList customer={customer} />
                <p className="mt-2 text-sm">
                  <TextLink href="/rules">Change your rules</TextLink>
                </p>
              </Section>
              {customer.fit?.reasons?.length ? (
                <details className="group text-sm">
                  <summary className="cursor-pointer text-ink-muted touch:py-3 hover:text-ink">
                    How we got to this match
                  </summary>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">
                    {customer.fit.reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </>
          )}
        </div>
        <div className="grid min-w-0 content-start gap-6">
          <Section title={foundWho(customer) ?? "People"}>
            <People customer={customer} />
          </Section>
          <Section title="Facts">
            <Facts customer={customer} campaign={typeName} />
          </Section>
          {uses.length ? (
            <Section title="Uses a competitor">
              <Competitors uses={uses} />
            </Section>
          ) : null}
          <History customer={customer} contact={contact} />
        </div>
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3 sm:px-6">
        {checking ? null : (
          <NextStepButton
            target={target}
            runId={listRunId}
            customer={customer}
            contact={contact}
            size="md"
            main
          />
        )}
        {FEATURES.askInroad ? (
          <Button
            variant="quiet"
            onClick={() => ask.show(`What should I know about ${customer.name}?`)}
          >
            <span>
              Ask<span className="max-sm:sr-only"> IntroLee</span>
            </span>
          </Button>
        ) : null}
        <div className="ml-auto">
          <NotAFitCompany
            key={customer.name}
            target={target}
            names={[customer.name]}
            onDone={close}
          />
        </div>
      </footer>
    </div>
  );
}

export function LiveCustomerPage({ rank }: { rank: string }) {
  const router = useRouter();
  return (
    <Drawer
      open
      side="right"
      size="read"
      label="Company"
      onClose={() => router.push("/companies", { scroll: false })}
    >
      <SearchGate title="Companies" whileRunning>
        {(search) => <CustomerView key={search.run.run_id} {...search} rank={rank} />}
      </SearchGate>
    </Drawer>
  );
}
