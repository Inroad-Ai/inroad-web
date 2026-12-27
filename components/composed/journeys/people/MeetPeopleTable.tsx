"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, type MouseEvent } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Notice } from "@/components/ui/Notice";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { titleLine } from "@/lib/data/meet-list";

import { OpenToTalk, ReasonChip, WhereChip } from "./MeetChips";
import { MeetPersonActions } from "./MeetPersonActions";
import { bestWay } from "./meet-row";

interface Column {
  label: string;
  col: string;
  wide?: boolean;
  /** When set, the column is shown only if some person has a value for it. */
  shownFor?: (people: MeetPerson[]) => boolean;
}

const COLUMNS: Column[] = [
  { label: "Person", col: "w-1/4" },
  { label: "What you share", col: "" },
  { label: "Reason", col: "w-36" },
  {
    label: "Open to talk",
    col: "w-28",
    wide: true,
    shownFor: (people) => people.some((person) => Boolean(person.open_to_talk)),
  },
  { label: "Best way", col: "w-32", wide: true },
  { label: "Where it is", col: "w-32" },
];

// Clicks on these act on their own and must not also open the row.
const INTERACTIVE = "a,button,input,select,[role=menu]";

const shareOf = (person: MeetPerson) => person.common_ground?.[0]?.text ?? null;

/** A table from a tablet up, cards on a phone. The whole row or card opens the panel. */
export function MeetPeopleTable({ people, goalId }: { people: MeetPerson[]; goalId?: string }) {
  const router = useRouter();
  const search = useSearchParams().toString();
  // The person whose panel is open.
  const { id: openId } = useParams<{ id?: string }>();
  const [error, setError] = useState<string | null>(null);
  const hrefOf = (id: string) => `/contacts/${id}${search ? `?${search}` : ""}`;
  const showOpenToTalk = people.some((person) => Boolean(person.open_to_talk));
  const open = (event: MouseEvent, id: string) => {
    if (!(event.target as Element).closest(INTERACTIVE)) {
      router.push(hrefOf(id), { scroll: false });
    }
  };
  const menu = (person: MeetPerson) => (
    <MeetPersonActions person={person} goalId={goalId} onError={setError} />
  );

  return (
    <div className="grid grid-cols-1 min-w-0 gap-2">
      {error ? <Notice boxed>{error}</Notice> : null}

      <div className="overflow-hidden rounded-card border border-line bg-surface max-md:hidden">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-side">
            <tr>
              {COLUMNS.map((column) =>
                column.shownFor && !column.shownFor(people) ? null : (
                  <th
                    key={column.label}
                    scope="col"
                    className={`h-10 truncate px-3 text-left text-xs font-sans-medium text-ink-muted ${column.col} ${column.wide ? "max-xl:hidden" : ""}`}
                  >
                    {column.label}
                  </th>
                ),
              )}
              <th scope="col" className="w-12">
                <span className="sr-only">More</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr
                key={person.id}
                onClick={(event) => open(event, person.id)}
                className={`h-14 cursor-pointer border-t border-line hover:bg-surface-raised ${person.id === openId ? "bg-accent-subtle" : ""}`}
              >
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
                      <p className="truncate text-xs text-ink-muted" title={titleLine(person)}>
                        {titleLine(person)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-3 text-ink" title={shareOf(person) ?? undefined}>
                  <span className="line-clamp-2 break-words">
                    {shareOf(person) ?? <span className="text-ink-faint">Nothing found yet</span>}
                  </span>
                </td>
                <td className="px-3">
                  <ReasonChip person={person} />
                </td>
                {showOpenToTalk ? (
                  <td className="px-3 max-xl:hidden">
                    <OpenToTalk person={person} />
                  </td>
                ) : null}
                <td className="px-3 text-ink max-xl:hidden">{bestWay(person)}</td>
                <td className="px-3">
                  <WhereChip person={person} />
                </td>
                <td className="px-2">{menu(person)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid grid-cols-1 gap-2.5 md:hidden">
        {people.map((person) => (
          <li
            key={person.id}
            onClick={(event) => open(event, person.id)}
            className="min-w-0 rounded-card border border-line bg-surface p-3.5"
          >
            <div className="flex items-center gap-3">
              <Avatar name={person.name} />
              <div className="min-w-0 flex-1">
                <Link
                  href={hrefOf(person.id)}
                  scroll={false}
                  className="block truncate font-sans-semibold text-ink"
                >
                  {person.name}
                </Link>
                <p className="truncate text-xs text-ink-muted">{titleLine(person)}</p>
              </div>
              {menu(person)}
            </div>
            {shareOf(person) ? (
              <p className="mt-2 break-words text-sm text-ink">{shareOf(person)}</p>
            ) : null}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <ReasonChip person={person} />
              {person.open_to_talk ? <OpenToTalk person={person} /> : null}
              <span>{bestWay(person)}</span>
              <WhereChip person={person} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
