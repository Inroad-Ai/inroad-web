"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { BoardFailed, BoardLoading } from "@/components/composed/conversation/BoardStates";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { ListTools } from "@/components/ui/ListTools";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { useFounderSearch, type ProductRef } from "@/lib/data/founder";
import { moveDeal, useDealCalls } from "@/lib/data/founder-deals";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { matchesWords } from "@/lib/data/list-search";
import {
  boardOf,
  COLUMN_LABEL,
  dealsFrom,
  headline,
  movePlan,
  needsConfirm,
  type Deal,
  type DealColumn,
} from "@/lib/founder/deals";
import { needsTools } from "@/lib/list-page";

import { ProductGate } from "../live/GoalGate";
import { DealColumns } from "./DealColumns";
import { DealList } from "./DealList";
import { DealsEmpty } from "./DealsEmpty";
import { DealsSaidNo } from "./DealsSaidNo";
import { ViewSwitch } from "./ViewSwitch";

function Header({ waiting }: { waiting: number }) {
  const label = `Read ${waiting} ${waiting === 1 ? "email" : "emails"}`;
  return (
    <PageHeader
      title="Deals"
      icon="kanban"
      info="Everyone you write to, from first email to customer."
      compact
      actions={
        waiting ? (
          <Button
            href="/messages"
            size="sm"
            className="max-sm:h-11 max-sm:w-11"
            icon={<Ic n="mail" />}
          >
            <span className="max-sm:sr-only">{label}</span>
          </Button>
        ) : null
      }
    />
  );
}

interface Asked {
  card: Deal;
  column: DealColumn;
}

function Board({ goalId, deals }: { goalId: string; deals: Deal[] }) {
  const router = useRouter();
  const list = useSearchParams().get("view") === "list";
  const [now] = useState(() => Date.now());
  const [asked, setAsked] = useState<Asked | null>(null);
  const [said, setSaid] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const board = boardOf(deals);
  const found = deals.filter((deal) => matchesWords(query, [deal.name, deal.why, deal.notes]));
  const shown = query ? boardOf(found) : board;

  async function run(card: Deal, column: DealColumn) {
    const plan = movePlan(card, column);
    if (!plan || busy) return;
    setBusy(true);
    setProblem(null);
    setSaid("");
    try {
      await moveDeal(goalId, plan);
      // Booking the call is what moves the card, so nothing has moved yet.
      if (plan.book) router.push(plan.book);
      else setSaid(`${card.name} moved to ${COLUMN_LABEL[column]}.`);
    } catch {
      setProblem(`${card.name} did not move. Try again.`);
    } finally {
      setBusy(false);
    }
  }

  const move = (card: Deal, column: DealColumn) => {
    if (needsConfirm(card, column)) setAsked({ card, column });
    else void run(card, column);
  };

  return (
    <div aria-busy={busy || undefined}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-sans-semibold text-ink">{headline(board)}</h2>
        <ViewSwitch list={list} />
      </div>
      {needsTools(deals.length) ? (
        <div className="mb-4">
          <ListTools
            find={{ label: "Search deals", value: query, onChange: setQuery }}
            onClear={query ? () => setQuery("") : undefined}
          />
        </div>
      ) : null}
      {problem ? (
        <Notice boxed className="mb-4">
          {problem}
        </Notice>
      ) : null}
      <p role="status" className="sr-only">
        {said}
      </p>
      {query && !found.length ? (
        <NoMatch total={deals.length} many="deals" onClear={() => setQuery("")} />
      ) : list ? (
        <DealList key={query} board={shown} now={now} onMove={move} />
      ) : (
        <DealColumns board={shown} now={now} onMove={move} />
      )}
      <DealsSaidNo goalId={goalId} cards={shown.lost} onMove={move} />
      <Modal open={asked !== null} onClose={() => setAsked(null)} title="Did you send it yourself?">
        <p className="text-sm text-ink-muted">
          The email to {asked?.card.name} has not been sent from here. Moving the card records it as
          sent.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            onClick={() => {
              if (asked) void run(asked.card, asked.column);
              setAsked(null);
            }}
          >
            Yes, I sent it
          </Button>
          <Button variant="ghost" onClick={() => setAsked(null)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function DealsBody({ target }: { target: ProductRef }) {
  const { goalId } = target;
  // Only for the links into the Companies list, so the board never waits for it.
  const search = useFounderSearch(target);
  const contacts = useFounderContacts(goalId);
  const calls = useDealCalls(goalId);
  const deals =
    // Saved companies (/api/companies) belong to the job search, so a founder card comes from
    // the people written to and their calls only.
    contacts.status === "ready" && calls.status === "ready"
      ? dealsFrom([], contacts.data, calls.data, search.status === "ready" ? search.data : null)
      : null;
  const waiting = deals?.filter((card) => card.column === "written").length ?? 0;
  const failed =
    contacts.status === "error"
      ? contacts.message
      : calls.status === "error"
        ? calls.message
        : null;

  const body = () => {
    if (failed !== null) {
      return (
        <BoardFailed
          message={failed}
          onRetry={() => {
            contacts.reload();
            calls.reload();
          }}
        />
      );
    }
    if (!deals) return <BoardLoading />;
    return deals.length ? <Board goalId={goalId} deals={deals} /> : <DealsEmpty />;
  };

  return (
    <>
      <Header waiting={waiting} />
      {body()}
    </>
  );
}

export function DealsPage() {
  return <ProductGate title="Deals">{(target) => <DealsBody target={target} />}</ProductGate>;
}
