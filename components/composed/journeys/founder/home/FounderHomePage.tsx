"use client";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { WorkingNow } from "@/components/composed/journeys/WorkingNow";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { useDealCalls } from "@/lib/data/founder-deals";
import {
  useFirstSearch,
  useFounderProduct,
  useFounderSearch,
  useProductChoice,
  type ProductRef,
} from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { counted } from "@/lib/explore/lists";
import { FEATURES } from "@/lib/features";
import {
  funnel,
  isFirstDay,
  needsYes,
  newestFirst,
  thisWeek,
  waitingLine,
} from "@/lib/founder/daily";
import { homeCard } from "@/lib/founder/home";
import { homeStep } from "@/lib/founder/home-step";
import { leadsFrom, type Lead } from "@/lib/founder/leads";
import { isSearching, liveCustomerHref } from "@/lib/founder/live";
import { bestFirst } from "@/lib/founder/match";
import { isRunningTask, wholeSearch } from "@/lib/founder/more";
import { reachedByCompany } from "@/lib/founder/outcomes";
import { isComplete } from "@/lib/founder/product";
import { openLabel } from "@/lib/open-label";
import { useCurrentUser } from "@/lib/workspace/goals";
import { useNarrow } from "@/hooks/useNarrow";

import { CouldFit } from "../companies/CouldFit";
import { LiveBuild } from "../launch/LiveBuild";
import { useLaunch } from "../launch/LaunchProvider";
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

const NEWEST = 3;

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
      <span className="font-sans-semibold text-accent">Ask Introlee</span>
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

  const run = wholeSearch(search.data);
  const couldFit = search.data?.couldFit ?? [];
  const card = homeCard(product.data, run, !run && homeStep(first).fromSite);
  const listed = card === "customers" ? run : null;
  const searching = card === "searching";
  const sent =
    contacts.status === "ready"
      ? contacts.data.filter((c) => c.product_id === target.productId)
      : [];
  const noWebsite = isComplete(product.data) && !product.data.product?.website;

  const lookNow = <SearchAgain target={target} label="Check for new companies" variant="quiet" />;
  const reading = !run && (first.phase === "reading" || first.phase === "starting");
  if (searching || reading) {
    return (
      <HomeTemplate
        title={named("Welcome")}
        sub="We are finding your customers. They show here as they arrive, about 2 to 3 minutes in all."
      >
        <LiveBuild target={target} footer={<ThreeAnswers target={target} />} />
      </HomeTemplate>
    );
  }

  if (!listed) {
    return (
      <HomeTemplate
        title={named(card === "empty" ? "Your search finished" : "Welcome")}
        sub={
          card === "empty"
            ? "Nothing is running now. Here is what it found and what to do next."
            : "One step and we start looking."
        }
        aside={<HomeAside noWebsite={noWebsite} target={target} />}
        bottom={<ThreeAnswers target={target} />}
      >
        {couldFit.length ? (
          <CouldFit
            target={target}
            customers={couldFit}
            running={isRunningTask(search.data, "check")}
            busy={search.data !== null && isSearching(search.data)}
          />
        ) : (
          <NothingYet card={card} target={target} run={run} first={first} product={product.data} />
        )}
        <RecentActivity run={run} />
      </HomeTemplate>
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
  if (isFirstDay(sent)) {
    // A company to decide on can wait until the founder has seen the good ones.
    const written = yes.filter((item) => item.kind === "email");
    const best = bestFirst(leads)[0]?.customer;
    const count = counted(customers.length, "company", "companies");
    return (
      <HomeTemplate
        title={named("Your customers are ready")}
        sub={`${count} could buy ${listed.product.name}.${customers.length > 1 ? " The best one is first." : ""}`}
        action={
          <>
            <SearchAgain target={target} label="Find more companies" variant="quiet" size="md" />
            {best ? (
              <Button href={liveCustomerHref(listed, best)}>
                {openLabel(best.name, "the best company")}
              </Button>
            ) : null}
          </>
        }
        top={written.length ? <NeedsYes items={written} run={listed} writing={false} /> : null}
      >
        <LiveBuild target={target} footer={<ThreeAnswers target={target} />} />
      </HomeTemplate>
    );
  }

  const answered = sent.filter((c) => c.status === "replied");
  const drafts = sent.filter((c) => c.status === "draft").length;
  return (
    <HomeTemplate
      title={named(greetingFor(new Date()))}
      sub={waitingLine(answered.length, drafts)}
      headerActions={narrow ? undefined : lookNow}
      top={<Funnel steps={funnel(customers.length, sent, booked)} />}
      aside={
        <>
          <NewSinceYouAsked target={target} />
          <ThisWeek items={thisWeek(sent, booked)}>
            <HomeReminders
              goalId={target.goalId}
              contacts={contacts.status === "ready" ? contacts.data : []}
              leads={leads}
            />
          </ThisWeek>
          <WorkingNow />
          <Panel title="Looking again">
            <LookAgain target={target} />
            {narrow ? lookNow : null}
          </Panel>
        </>
      }
      bottom={<AskRow />}
    >
      {answered[0] ? <AnswerCard contact={answered[0]} more={answered.length - 1} /> : null}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <NeedsYes items={yes} run={listed} writing={false} />
        <div className="grid min-w-0 gap-4">
          <CompanyRows
            title="Newest finds"
            leads={rowsOf(newestFirst(customers).slice(0, NEWEST))}
            run={listed}
          />
          <RecentActivity run={run} />
        </div>
      </div>
    </HomeTemplate>
  );
}

/** The founder's Home, for the product on screen. */
export function FounderHomePage({ goalId }: { goalId: string }) {
  const { list, current } = useProductChoice(goalId);
  const launch = useLaunch();
  if (list.status === "error") return <HomeFailed onRetry={list.reload} />;
  if (list.status !== "ready") return <HomeLoading />;
  if (current) return <Product key={current.id} target={{ goalId, productId: current.id }} />;
  return (
    <HomeTemplate
      title="Which product should we find customers for?"
      sub="Customers and competitors are found for one product at a time."
      action={<Button onClick={launch}>Add your website</Button>}
    />
  );
}
