import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import type { CompareRow } from "@/lib/data/compare-people";
import { titleLine } from "@/lib/data/meet-list";

import { CompareCell } from "./CompareCell";

/** One column for each person from a tablet up. On a phone, one block for each question. */
export function CompareTable({
  people,
  rows,
  firstId,
}: {
  people: MeetPerson[];
  rows: CompareRow[];
  firstId: string | null;
}) {
  const shade = (person: MeetPerson) => (person.id === firstId ? "bg-accent-subtle" : "");
  return (
    <>
      <div className="overflow-hidden rounded-card border border-line bg-surface max-md:hidden">
        <table className="w-full table-fixed text-sm">
          <thead>
            <tr>
              <td className="w-1/5" />
              {people.map((person) => (
                <th
                  key={person.id}
                  scope="col"
                  className={`border-l border-line p-4 text-left align-top ${shade(person)}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Avatar name={person.name} />
                    {person.id === firstId ? <Badge tone="amber">Start here</Badge> : null}
                  </div>
                  <Link
                    href={`/contacts/${person.id}`}
                    className="mt-3 block break-words font-sans-semibold text-ink hover:underline"
                  >
                    {person.name}
                  </Link>
                  <p className="break-words text-xs font-sans-regular text-ink-muted">
                    {titleLine(person)}
                  </p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.question} className="border-t border-line">
                <th
                  scope="row"
                  className="px-4 py-3 text-left align-top font-sans-regular text-ink-muted"
                >
                  {row.question}
                </th>
                {people.map((person, i) => {
                  const answer = row.answers[i];
                  return (
                    <td
                      key={person.id}
                      className={`border-l border-line px-4 py-3 align-top ${shade(person)}`}
                    >
                      {answer ? <CompareCell answer={answer} /> : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 md:hidden">
        {rows.map((row) => (
          <section key={row.question} className="rounded-card border border-line bg-surface p-4">
            <h3 className="text-sm font-sans-semibold text-ink">{row.question}</h3>
            <dl className="mt-2 divide-y divide-line text-sm">
              {people.map((person, i) => {
                const answer = row.answers[i];
                return (
                  <div
                    key={person.id}
                    className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-label-value-wide sm:gap-3"
                  >
                    <dt className="min-w-0 break-words text-ink-muted">
                      <Link
                        href={`/contacts/${person.id}`}
                        className="inline-flex min-h-8 items-center gap-2 font-sans-medium text-ink hover:underline"
                      >
                        <Avatar name={person.name} size="xs" />
                        <span className="min-w-0 break-words">{person.name}</span>
                      </Link>
                    </dt>
                    <dd className="min-w-0 max-sm:pl-8">
                      {answer ? <CompareCell answer={answer} /> : null}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
