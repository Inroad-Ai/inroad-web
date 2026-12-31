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
import {
  domainOf,
  findCustomer,
  KIND_LABEL,
  positionOf,
  typeNamer,
  webLink,
} from "@/lib/founder/customers";
import { ratingOf } from "@/lib/founder/fit";
import { isChecking, liveCustomerHref } from "@/lib/founder/live";
import { contactFor, statusLabel } from "@/lib/founder/outreach";
import { sizeText } from "@/lib/founder/size";

import { CheckingFound, Checking } from "./CheckingRow";
import { Competitors, Facts, History, People, Quotes, Section } from "../companies/CompanySections";
import { CheckList } from "../fit/CheckList";
import { CheckMarks } from "../fit/CheckMarks";
import { FitBadge } from "../fit/FitBadge";
import { NotAFitCompany } from "./NotAFitCompany";
import { WriteMessage } from "./WriteMessage";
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
  const checking = isChecking(customer as FounderCustomer);
  const rating = ratingOf(customer);
  const open = (to: FounderCustomer) =>
    router.push(liveCustomerHref(run, to, moving), { scroll: false });
  const close = () => router.push("/companies", { scroll: false });

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
        <h2 className="line-clamp-2 min-w-0 flex-1 text-lg font-sans-semibold leading-snug text-ink">
          {customer.name}
        </h2>
        <div className="flex gap-1 sm:hidden">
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
        </div>
        <Button size="sm" variant="ghost" aria-label="Close" onClick={close}>
          <Ic n="x" size="s" />
        </Button>
      </header>

      <div className="grid flex-1 auto-rows-max grid-cols-1 content-start gap-6 overflow-y-auto overscroll-contain p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="md" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
              <span>{KIND_LABEL[customer.kind]}</span>
              <span>{typeName}</span>
              {customer.kind === "company" || customer.kind === "place" ? (
                <span>{sizeText(customer.staff)}</span>
              ) : null}
              <span>
                {place} of {total}
              </span>
              {site ? (
                <TextLink href={site} external>
                  {domainOf(customer)}
                </TextLink>
              ) : null}
            </p>
          </div>
        </div>
        {checking ? (
          <div role="status" className="space-y-1">
            <Checking />
            <CheckingFound customer={customer as FounderCustomer} />
          </div>
        ) : (
          <>
            <section className="rounded-card border border-accent-line bg-gradient-to-b from-surface to-accent-subtle p-4">
              <h3 className="text-sm font-sans-semibold text-accent-hover">Why now</h3>
              <p className="mt-1 text-sm text-ink">{customer.why || "No reason read yet"}</p>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                {contact && contact.status !== "none" ? (
                  <Badge>{statusLabel(contact.status)}</Badge>
                ) : null}
                {rating ? <FitBadge rating={rating} /> : null}
                <CheckMarks customer={customer} />
              </p>
            </section>
            {customer.fit ? (
              <Section title="Why this fit">
                <ul className="list-disc pl-5 text-sm text-ink">
                  {(customer.fit.reasons ?? []).map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </Section>
            ) : null}
            <Section title="Your checks">
              <CheckList customer={customer} />
              <TextLink href="/rules">Change your checks</TextLink>
            </Section>
            <Section title="What they said">
              <Quotes customer={customer} />
            </Section>
          </>
        )}
        <Section title="Facts">
          <Facts customer={customer} />
        </Section>
        <Section title="People">
          <People customer={customer} />
        </Section>
        {checking ? null : (
          <Section title="Competitors">
            <Competitors uses={usesCompetitors(customer, run.competitors ?? [])} />
          </Section>
        )}
        <History customer={customer} contact={contact} />
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-3 tiny:gap-1 sm:p-4">
        {checking ? null : <WriteMessage target={target} runId={listRunId} customer={customer} />}
        {FEATURES.askInroad ? (
          <Button
            variant="quiet"
            onClick={() => ask.show(`What should I know about ${customer.name}?`)}
          >
            <span>
              Ask<span className="max-sm:sr-only"> Inroad</span>
            </span>
          </Button>
        ) : null}
        <NotAFitCompany
          key={customer.name}
          target={target}
          names={[customer.name]}
          onDone={close}
        />
        <div className="ml-auto flex gap-2 max-sm:hidden">
          <Button
            size="sm"
            variant="quiet"
            disabled={!previous}
            onClick={() => previous && open(previous)}
          >
            Previous
          </Button>
          <Button size="sm" variant="quiet" disabled={!next} onClick={() => next && open(next)}>
            Next
          </Button>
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
      label="Company"
      onClose={() => router.push("/companies", { scroll: false })}
    >
      <SearchGate title="Companies" whileRunning>
        {(search) => <CustomerView key={search.run.run_id} {...search} rank={rank} />}
      </SearchGate>
    </Drawer>
  );
}
