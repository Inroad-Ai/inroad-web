"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, type ReactNode } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { RecordSkeleton } from "@/components/composed/screen/Skeletons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { IconButton } from "@/components/ui/IconButton";
import { Ic } from "@/components/ui/kit";
import { PanelFrame, SidePanel } from "@/components/ui/SidePanel";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { showingRecord } from "@/lib/ask/open-record";
import { useOlderCompany, type ProductRef } from "@/lib/data/founder";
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
import { GateFrame } from "./GoalGate";
import { NotAFitCompany } from "./NotAFitCompany";
import { SearchGate, type FinishedSearch } from "./SearchGate";

function Replaced({ onClose }: { onClose: () => void }) {
  return (
    <PanelFrame title="Company" onClose={onClose}>
      <EmptyBlock
        title="This company is not in your list any more"
        action={
          <Button href="/companies" size="sm" variant="quiet">
            Back to companies
          </Button>
        }
      >
        You may have marked it as not a fit, or a newer search may have left it out.
      </EmptyBlock>
    </PanelFrame>
  );
}

/** An address from before links named the company: its own search says which one it meant. */
function OlderLink({
  target,
  runId,
  rank,
  onClose,
}: {
  target: ProductRef;
  runId: string | null;
  rank: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const older = useOlderCompany(target, runId, rank);
  const company = older.status === "ready" ? older.data : null;
  useEffect(() => {
    if (!company || !runId) return;
    const named = new URLSearchParams({ run: runId, company });
    router.replace(`/companies/customers/${rank}?${named}`, { scroll: false });
  }, [company, rank, runId, router]);
  if (older.status === "ready" && !company) return <Replaced onClose={onClose} />;
  return (
    <PanelFrame title="Company" onClose={onClose}>
      {older.status === "error" ? (
        <ErrorBlock what="this company" onRetry={older.reload} />
      ) : (
        <RecordSkeleton label="Loading this company" />
      )}
    </PanelFrame>
  );
}

export function CustomerView({
  target,
  run,
  product,
  listRunId,
  rank,
}: FinishedSearch & { rank: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const ask = useAsk();
  const contacts = useFounderContacts(target.goalId);
  const runId = params.get("run");
  const named = params.get("company");
  const customer = findCustomer(run, rank, runId, named);
  const contact =
    customer !== "replaced" && contacts.status === "ready"
      ? contactFor(contacts.data, target.productId, customer)
      : null;
  // So a question typed into Ask about "this one" means the person at this company.
  const personId = contact?.person_id ?? null;
  useEffect(() => showingRecord(personId), [personId]);
  const close = () => router.push("/companies", { scroll: false });
  if (customer === "replaced") {
    return named || runId === run.run_id ? (
      <Replaced onClose={close} />
    ) : (
      <OlderLink target={target} runId={runId} rank={rank} onClose={close} />
    );
  }

  const { place, total, previous, next } = positionOf(run, customer);
  const typeName = typeNamer(product.customer_types)(customer.customer_type);
  const site = webLink(customer.url);
  const checking = isChecking(customer);
  const uses = checking ? [] : usesCompetitors(customer, run.competitors ?? []);
  const rating = ratingOf(customer);
  const open = (to: FounderCustomer) => router.push(liveCustomerHref(run, to), { scroll: false });

  const facts = factLine(customer);
  const rules = rulesLine(customer);
  return (
    <PanelFrame
      lead={<CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="md" />}
      title={customer.name}
      sub={
        <p className="flex flex-wrap items-center gap-x-2">
          {facts.length ? <span>{facts.join(" · ")}</span> : null}
          {site ? (
            <TextLink href={site} external>
              {domainOf(customer)}
            </TextLink>
          ) : null}
          <SocialLinks links={customer.facts?.links} name={customer.name} />
        </p>
      }
      tools={
        <>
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
        </>
      }
      onClose={close}
      footer={
        <>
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
                Ask<span className="max-sm:sr-only"> Introlee</span>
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
        </>
      }
    >
      <div className="grid auto-rows-max grid-cols-1 content-start gap-6 split:grid-cols-main-side">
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
    </PanelFrame>
  );
}

export function LiveCustomerPage({ rank }: { rank: string }) {
  const router = useRouter();
  const close = useCallback(() => router.push("/companies", { scroll: false }), [router]);
  const frame = useMemo(
    () => ({
      loading: <RecordSkeleton label="Loading this company" />,
      wrap: (content: ReactNode) => (
        <PanelFrame title="Company" onClose={close}>
          {content}
        </PanelFrame>
      ),
    }),
    [close],
  );
  return (
    <SidePanel size="read" label="Company" onClose={close}>
      <GateFrame.Provider value={frame}>
        <SearchGate title="Companies" whileRunning record>
          {(search) => <CustomerView key={search.run.run_id} {...search} rank={rank} />}
        </SearchGate>
      </GateFrame.Provider>
    </SidePanel>
  );
}
