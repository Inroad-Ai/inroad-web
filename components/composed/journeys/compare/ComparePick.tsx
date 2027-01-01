"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { PickList } from "@/components/ui/PickList";
import { usePagination } from "@/hooks/usePagination";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { MAX_COMPARE, canCompare, compareHint, compareHref } from "@/lib/data/compare-people";
import { matchesWords } from "@/lib/data/list-search";
import { titleLine } from "@/lib/data/meet-list";
import { isNotRelevant, sortPeople } from "@/lib/data/meet-people-view";
import { CARDS_PAGE, needsTools } from "@/lib/list-page";

/** Pick who to compare without leaving the page. The best ranked come first. */
export function ComparePick({ people, start }: { people: MeetPerson[]; start: string[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState(start);
  const [query, setQuery] = useState("");
  const all = people.filter((person) => !isNotRelevant(person));
  const shown = sortPeople(
    all.filter((person) =>
      matchesWords(query, [person.name, person.title, person.org, person.common_ground?.[0]?.text]),
    ),
    "fit",
  );
  const pages = usePagination(shown, CARDS_PAGE, query);
  const toggle = (id: string) =>
    setPicked((now) => (now.includes(id) ? now.filter((one) => one !== id) : [...now, id]));
  return (
    <section aria-label="Pick who to compare" className="grid grid-cols-1 min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-sans-semibold text-ink">
            Pick two or three people to compare
          </h2>
          <p role="status" className="mt-1 text-sm text-ink-muted">
            {picked.length ? `${picked.length} picked. ` : ""}
            {picked.length ? (compareHint(picked.length) ?? "") : "The best matches come first."}
          </p>
        </div>
        <Button
          disabled={!canCompare(picked.length)}
          onClick={() => router.push(compareHref(picked))}
        >
          Compare
        </Button>
      </div>
      {needsTools(all.length) ? (
        <ListTools
          find={{ label: "Search names or companies", value: query, onChange: setQuery }}
          onClear={query ? () => setQuery("") : undefined}
        >
          {picked.length ? (
            <Button size="sm" variant="ghost" onClick={() => setPicked([])}>
              Clear your picks
            </Button>
          ) : null}
        </ListTools>
      ) : null}
      {shown.length ? (
        <PickList
          label="People"
          items={pages.pageItems.map((person) => ({
            id: person.id,
            name: person.name,
            line: person.common_ground?.[0]?.text ?? titleLine(person),
          }))}
          picked={picked}
          onPick={toggle}
          full={picked.length >= MAX_COMPARE}
        />
      ) : all.length ? (
        <NoMatch total={all.length} many="people" onClear={() => setQuery("")} />
      ) : (
        <EmptyBlock
          title="Nobody to compare yet"
          action={
            <Button size="sm" href="/contacts">
              Go to People
            </Button>
          }
        >
          People show here once a search has found them.
        </EmptyBlock>
      )}
      <Pagination
        page={pages.page}
        pageCount={pages.pageCount}
        total={pages.total}
        pageSize={pages.pageSize}
        onChange={pages.setPage}
      />
    </section>
  );
}
