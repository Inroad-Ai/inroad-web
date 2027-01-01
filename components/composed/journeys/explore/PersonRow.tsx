import Link from "next/link";

import { Claim } from "@/components/composed/workspace/Claim";
import { Avatar } from "@/components/ui/Avatar";
import type { ExplorePerson } from "@/lib/data/explore";
import { safeHref } from "@/lib/safe-href";

import { FollowButton } from "./FollowButton";
import { SaveButton } from "./Trail";

function PersonName({ person }: { person: ExplorePerson }) {
  const className = "font-sans-semibold text-ink underline underline-offset-4";
  const external = person.external ? safeHref(person.href) : null;
  if (!person.href || (person.external && !external))
    return <p className="font-sans-semibold text-ink">{person.name}</p>;
  return external ? (
    <a href={external} target="_blank" rel="noreferrer noopener" className={className}>
      {person.name}
    </a>
  ) : (
    <Link href={person.href} className={className}>
      {person.name}
    </Link>
  );
}

/** One person worth following: who they are, why, and Follow and Save. */
export function PersonRow({ person: p, slug }: { person: ExplorePerson; slug: string }) {
  const page = `/explore/${slug}/people`;
  return (
    <li className="flex flex-wrap items-start justify-between gap-3 border-t border-line p-4 first:border-t-0">
      <div className="flex min-w-0 flex-1 basis-64 items-start gap-3">
        <Avatar name={p.name} size="md" />
        <div className="min-w-0">
          <PersonName person={p} />
          <p className="text-sm text-ink-muted">{p.headline}</p>
          <ul className="mt-1 grid gap-1 text-sm text-ink">
            {p.why.map((w) => (
              <li key={w.text}>
                <Claim claim={w} />
              </li>
            ))}
          </ul>
          {p.canWrite ? (
            <p className="mt-2 text-sm">
              <Link
                href={`/messages/new?person=${p.id}`}
                className="font-sans-semibold text-ink underline underline-offset-4"
              >
                Write to {p.name}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 items-start gap-2">
        <FollowButton id={p.id} name={p.name} href={page} />
        <SaveButton
          size="xs"
          item={{
            id: `person:${p.id}`,
            kind: "Person",
            label: p.name,
            href: p.external ? page : (p.href ?? page),
          }}
        />
      </div>
    </li>
  );
}
