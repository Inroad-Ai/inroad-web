"use client";

import type { ReactNode } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { WorkingNow } from "@/components/composed/journeys/WorkingNow";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Spinner } from "@/components/ui/Spinner";
import { useDealCalls } from "@/lib/data/founder-deals";
import {
  useFirstSearch,
  useFounderProduct,
  useFounderSearch,
  useProductChoice,
  type ProductRef,
} from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { FEATURES } from "@/lib/features";
import {
  funnel,
  isFirstDay,
  needsYes,
  newestFirst,
  thisWeek,
  waitingLine,
} from "@/lib/founder/daily";
import { bestCustomers, homeCard } from "@/lib/founder/home";
import { homeStep } from "@/lib/founder/home-step";
import { leadsFrom, type Lead } from "@/lib/founder/leads";
import { liveRun } from "@/lib/founder/live";
import { reachedByCompany } from "@/lib/founder/outcomes";
import { isComplete } from "@/lib/founder/product";
import { useCurrentUser } from "@/lib/workspace/goals";
import { useNarrow } from "@/hooks/useNarrow";

import { SearchAgain } from "../live/SearchAgain";
import { AnswerCard, ThisWeek } from "./DailySide";
import { Funnel } from "./Funnel";
import { HomeReminders } from "./HomeReminders";
import { HomeAside, NewSinceYouAsked } from "./HomeAside";
import { CompanyRows, NeedsYes } from "./HomeCards";
import { HomeFailed, HomeLoading } from "./HomeStates";
import { LookAgain } from "./LookAgain";
import { NothingYet } from "./NothingYet";
import { RecentActivity } from "./RecentActivity";
import { ThreeAnswers } from "./ThreeAnswers";

const ROWS = 5;
const NEWEST = 3;

function Title({ title, sub, action }: { title: string; sub: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-xl font-sans-semibold text-ink sm:text-2xl">{title}</h2>
        <div className="mt-1 text-sm text-ink-muted">{sub}</div>
      </div>
      {action}
    </div>
  );
}

/** A phone has Ask in its top bar and Talk in its bottom one, so this is for wider screens. */
function AskRow() {
  const ask = useAsk();
  if (!FEATURES.askInroad) return null;
  return (
    <button
      type="button"
      onClick={() => ask.show()}
      className="flex w-full items-center justify-between gap-3 rounded-card max-md:hidden border border-accent-line bg-surface px-4 py-3 text-left text-sm text-ink-muted shadow-pop"
    >
      Ask, or say which companies you want
      <span className="font-sans-semibold text-accent">Ask Inroad</span>
    </button>
  );
}

function Product({ target }: { target: ProductRef }) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);
  const first = useFirstSearch(target);
  const contacts = useFounderContacts(target.goalId);
  const calls = useDealCalls(target.goalId);
  const { firstName } = useCurrentUser();
  const narrow = useNarrow();
  const named = (words: string) => (firstName ? `${words}, ${firstName}` : words);

  if (product.status === "error" || search.status === "error") {
    return (
      <HomeFailed
        onRetry={() => {
          product.reload();
          search.reload();
        }}
      />
    );
  }
  if (
    product.status !== "ready" ||
    search.status !== "ready" ||
    contacts.status === "loading" ||
    calls.status === "loading"
  ) {
    return <HomeLoading />;
  }

  const run = search.data;
  const card = homeCard(product.data, run, !run && homeStep(first).fromSite);
  const live = liveRun(run);
  const listed = card === "customers" ? run : live;
  const searching = card === "searching";
  const sent =
    contacts.status === "ready"
      ? contacts.data.filter((c) => c.product_id === target.productId)
      : [];
  const noWebsite = isComplete(product.data) && !product.data.product?.website;

  const lookNow = <SearchAgain target={target} label="Check for new companies" variant="quiet" />;
  const header = (
    <PageHeader
      title="Home"
      icon="home"
      actions={card === "customers" && !narrow ? lookNow : undefined}
    />
  );
  const searchingLine = (count: number) => (
    <span role="status" className="flex items-center gap-2">
      <Spinner />
      Looking for companies with a reason to buy. {count} so far
    </span>
  );

  if (!listed) {
    return (
      <>
        {header}
        <Title
          title={named(card === "empty" ? "We are still looking" : "Welcome")}
          sub={
            searching
              ? searchingLine(0)
              : card === "empty"
                ? "Nothing fits what you asked for yet."
                : "One step and we start looking."
          }
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-main-side">
          <div className="min-w-0 space-y-4">
            {searching ? (
              <p className="rounded-card border border-line bg-surface p-5 text-sm text-ink-muted">
                This takes about 2 to 3 minutes. You can leave this page and come back.
              </p>
            ) : (
              <NothingYet card={card} target={target} run={run} first={first} />
            )}
            <RecentActivity run={run} />
          </div>
          <HomeAside noWebsite={noWebsite} target={target} />
        </div>
        <ThreeAnswers target={target} />
      </>
    );
  }

  const customers = listed.customers ?? [];
  // A failed read of the calls leaves the message counts, which are still true.
  const booked = calls.status === "ready" ? calls.data : [];
  const reached = reachedByCompany(sent, booked, target.productId);
  const leads = leadsFrom(customers, sent, target.productId).map((lead) => ({
    ...lead,
    reached: lead.contact ? reached.get(lead.contact.customer_key) : null,
  }));
  const byKey = new Map(leads.map((lead) => [lead.customer, lead]));
  const rowsOf = (picked: typeof customers): Lead[] =>
    picked.flatMap((customer) => byKey.get(customer) ?? []);
  const yes = needsYes(sent, leads);
  const best = rowsOf(bestCustomers(customers, ROWS));
  const count = `${customers.length} ${customers.length === 1 ? "company" : "companies"}`;

  if (searching || isFirstDay(sent)) {
    return (
      <>
        {header}
        <Title
          title={named(searching ? "Welcome" : "Your pipeline is ready")}
          sub={searching ? searchingLine(customers.length) : `${count} with a reason to buy now.`}
          action={searching ? undefined : <SearchAgain target={target} />}
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-main-side">
          <div className="min-w-0 space-y-4">
            <NeedsYes items={yes} run={listed} writing={searching} />
            <CompanyRows title={count} leads={best} run={listed} />
          </div>
          <HomeAside noWebsite={noWebsite} target={target} />
        </div>
        <ThreeAnswers target={target} />
      </>
    );
  }

  const answered = sent.filter((c) => c.status === "replied");
  const drafts = sent.filter((c) => c.status === "draft").length;
  return (
    <>
      {header}
      <Title title={named(greetingFor(new Date()))} sub={waitingLine(answered.length, drafts)} />
      <Funnel steps={funnel(customers.length, sent, booked)} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-main-side">
        <div className="min-w-0 space-y-4">
          {answered[0] ? <AnswerCard contact={answered[0]} more={answered.length - 1} /> : null}
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
            <NeedsYes items={yes} run={listed} writing={false} />
            <CompanyRows
              title="Newest finds"
              leads={rowsOf(newestFirst(customers).slice(0, NEWEST))}
              run={listed}
            />
          </div>
        </div>
        <aside className="h-fit space-y-4">
          <NewSinceYouAsked target={target} />
          <ThisWeek items={thisWeek(sent, booked)}>
            <HomeReminders
              goalId={target.goalId}
              contacts={contacts.status === "ready" ? contacts.data : []}
              leads={leads}
            />
          </ThisWeek>
          <WorkingNow />
          <RecentActivity run={run} />
          <Panel title="Looking again">
            <LookAgain target={target} />
            {narrow ? lookNow : null}
          </Panel>
        </aside>
      </div>
      <AskRow />
    </>
  );
}

/** The founder's Home, for the product on screen. */
export function FounderHomePage({ goalId }: { goalId: string }) {
  const { list, current } = useProductChoice(goalId);
  if (list.status === "error") return <HomeFailed onRetry={list.reload} />;
  if (list.status !== "ready") return <HomeLoading />;
  return (
    <div className="space-y-4">
      {current ? (
        <Product key={current.id} target={{ goalId, productId: current.id }} />
      ) : (
        <>
          <PageHeader title="Home" icon="home" />
          <div className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-base font-sans-semibold text-ink">Add your product</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Customers and competitors are found for one product at a time.
            </p>
            <Button href="/product/new" size="sm" className="mt-4">
              Add a product
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
