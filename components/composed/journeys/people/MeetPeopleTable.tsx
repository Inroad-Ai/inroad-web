"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, type MouseEvent } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { rowAction, titleLine } from "@/lib/data/meet-list";

import type { MeetSelection } from "./useMeetSelection";
import { ReasonChip, WhereChip } from "./MeetChips";
import { MeetPersonActions } from "./MeetPersonActions";
import { bestWay } from "./meet-row";

interface Column {
  label: string;
  col: string;
  /** Left out where there is no room for it beside the menu. */
  wide?: boolean;
}

const COLUMNS: Column[] = [
  { label: "Person", col: "xl:w-[20%]" },
  { label: "Company", col: "w-[17%] xl:w-[13%]" },
  { label: "Location", col: "w-[17%] xl:w-[12%]" },
  { label: "Industry", col: "w-[17%] xl:w-[12%]" },
  { label: "What you share", col: "", wide: true },
  { label: "Where it is", col: "w-[6.5rem]", wide: true },
];

// Clicks on these act on their own and must not also open the row.
const INTERACTIVE = "a,button,input,select,label,[role=menu]";

const shareOf = (person: MeetPerson) => person.common_ground?.[0]?.text ?? null;

/** One fact in its own column, cut to one line with the whole of it on hover. */
function Fact({ value }: { value: string | null | undefined }) {
  return value ? (
    <span className="line-clamp-2 break-words text-ink" title={value}>
      {value}
    </span>
  ) : (
    <span className="text-ink-faint">Not known</span>
  );
}

/** The one thing to do next with this person, without opening them first. */
function NextButton({ person, full = false }: { person: MeetPerson; full?: boolean }) {
  const action = rowAction(person);
  if (!action) return null;
  return (
    <Button
      size={full ? "sm" : "xs"}
      variant="quiet"
      href={action.href}
      icon={<Ic n={action.icon} size="s" />}
      aria-label={`${action.label}: ${person.name}`}
      className="border-solid"
    >
      {full ? action.label : action.short}
    </Button>
  );
}

/** A table from a tablet up, cards on a phone. The whole row or card opens the panel. */
export function MeetPeopleTable({
  people,
  goalId,
  selection,
  pageIds,
}: {
  people: MeetPerson[];
  goalId?: string;
  selection?: MeetSelection;
  /** Every id on the page, so the header checkbox can pick or clear the whole page. */
  pageIds?: string[];
}) {
  const router = useRouter();
  const search = useSearchParams().toString();
  // The person whose panel is open.
  const { id: openId } = useParams<{ id?: string }>();
  const [error, setError] = useState<string | null>(null);
  const hrefOf = (id: string) => `/contacts/${id}${search ? `?${search}` : ""}`;
  const open = (event: MouseEvent, id: string) => {
    if (!(event.target as Element).closest(INTERACTIVE)) {
      router.push(hrefOf(id), { scroll: false });
    }
  };
  const menu = (person: MeetPerson) => (
    <MeetPersonActions person={person} goalId={goalId} onError={setError} />
  );
  const pickable = Boolean(selection && pageIds);
  // The header checkbox acts on everyone on the page, not the whole list.
  const pagePicked = pickable
    ? (pageIds as string[]).every((id) => (selection as MeetSelection).has(id)) &&
      (pageIds as string[]).length > 0
    : false;
  const somePagePicked = pickable
    ? !pagePicked && (pageIds as string[]).some((id) => (selection as MeetSelection).has(id))
    : false;

  return (
    <div className="grid grid-cols-1 min-w-0 gap-2">
      {error ? <Notice boxed>{error}</Notice> : null}

      <div className="overflow-hidden rounded-card border border-line bg-surface max-md:hidden">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-side">
            <tr>
              {pickable ? (
                <th scope="col" className="w-10 px-3 text-left">
                  <Checkbox
                    aria-label={
                      pagePicked ? "Clear everyone on this page" : "Pick everyone on this page"
                    }
                    checked={pagePicked}
                    ref={(node) => {
                      if (node) node.indeterminate = somePagePicked;
                    }}
                    onChange={() => (selection as MeetSelection).selectAll(pageIds as string[])}
                  />
                </th>
              ) : null}
              {COLUMNS.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={`h-10 truncate px-3 text-left text-xs font-sans-medium text-ink-muted ${column.col} ${column.wide ? "max-xl:hidden" : ""}`}
                >
                  {column.label}
                </th>
              ))}
              <th scope="col" className="w-40">
                <span className="sr-only">What to do</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => {
              const picked = pickable ? (selection as MeetSelection).has(person.id) : false;
              return (
                <tr
                  key={person.id}
                  onClick={(event) => open(event, person.id)}
                  className={`h-14 cursor-pointer border-t border-line hover:bg-surface-raised ${
                    picked ? "bg-accent-subtle" : person.id === openId ? "bg-accent-subtle" : ""
                  }`}
                >
                  {pickable ? (
                    <td className="w-10 px-3">
                      <Checkbox
                        aria-label={`Pick ${person.name}`}
                        checked={picked}
                        onChange={() => (selection as MeetSelection).toggle(person.id)}
                      />
                    </td>
                  ) : null}
                  <td className="px-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={person.name} size="sm" />
                      <div className="min-w-0">
                        <Link
                          href={hrefOf(person.id)}
                          scroll={false}
                          title={person.name}
                          className="block truncate font-sans-semibold text-ink hover:underline"
                        >
                          {person.name}
                        </Link>
                        {person.title ? (
                          <p className="truncate text-xs text-ink-muted" title={person.title}>
                            {person.title}
                          </p>
                        ) : null}
                        {person.open_to_talk ? (
                          <p className="text-xs font-sans-medium text-success">Open to talk</p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-3">
                    <Fact value={person.org} />
                  </td>
                  <td className="px-3">
                    <Fact value={person.place} />
                  </td>
                  <td className="px-3">
                    <Fact value={person.industry} />
                  </td>
                  <td
                    className="px-3 py-2 text-ink max-xl:hidden"
                    title={shareOf(person) ?? undefined}
                  >
                    <ReasonChip person={person} />
                    <span className="line-clamp-2 break-words">
                      {shareOf(person) ?? <span className="text-ink-faint">Nothing found yet</span>}
                    </span>
                  </td>
                  <td className="px-3 max-xl:hidden">
                    <WhereChip person={person} />
                  </td>
                  <td className="px-2">
                    <div className="flex items-center justify-end gap-1">
                      <NextButton person={person} />
                      {menu(person)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="grid grid-cols-1 gap-2.5 md:hidden">
        {people.map((person) => {
          const picked = pickable ? (selection as MeetSelection).has(person.id) : false;
          return (
            <li
              key={person.id}
              onClick={(event) => open(event, person.id)}
              className={`min-w-0 rounded-card border bg-surface p-3.5 ${picked ? "border-accent/50 bg-accent-subtle" : "border-line"}`}
            >
              <div className="flex items-center gap-3">
                {pickable ? (
                  <label className="-my-3 -ml-3 -mr-2 grid h-11 w-11 shrink-0 cursor-pointer place-items-center">
                    <Checkbox
                      aria-label={`Pick ${person.name}`}
                      checked={picked}
                      onChange={() => (selection as MeetSelection).toggle(person.id)}
                    />
                  </label>
                ) : null}
                <Avatar name={person.name} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={hrefOf(person.id)}
                    scroll={false}
                    className="line-clamp-2 break-words font-sans-semibold text-ink"
                  >
                    {person.name}
                  </Link>
                  <p className="line-clamp-2 text-xs text-ink-muted">{titleLine(person)}</p>
                </div>
                {menu(person)}
              </div>
              {person.place || person.industry ? (
                <p className="mt-2 break-words text-xs text-ink-muted">
                  {[person.place, person.industry].filter(Boolean).join(" · ")}
                </p>
              ) : null}
              {shareOf(person) ? (
                <p className="mt-2 break-words text-sm text-ink">{shareOf(person)}</p>
              ) : null}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <ReasonChip person={person} />
                <WhereChip person={person} />
                {person.open_to_talk ? (
                  <span className="font-sans-medium text-success">Open to talk</span>
                ) : null}
                {/* No column heads on a card, so the words say what they are. */}
                <span>Best way: {bestWay(person)}</span>
              </div>
              <div className="mt-3 empty:hidden">
                <NextButton person={person} full />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
