import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

/** One quiet sentence about what is missing, and the button that adds it. */
export function GreyNote({
  children,
  href,
  action,
}: {
  children: ReactNode;
  href?: string;
  action?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-surface-raised px-4 py-3 text-sm text-ink">
      <p className="min-w-0 flex-1 basis-56">{children}</p>
      {href && action ? (
        <Button href={href} size="sm" variant="quiet">
          {action}
        </Button>
      ) : null}
    </div>
  );
}

/** No address was found. Finders are only suggested to someone who has connected none. */
export function NoAddresses({
  finders,
  page,
}: {
  finders: readonly unknown[] | null;
  page: string;
}) {
  if (finders?.length === 0)
    return (
      <GreyNote href="/integrations" action="Open connections">
        We found no email addresses. Connect Apollo or Hunter and we look there too.
      </GreyNote>
    );
  return (
    <GreyNote>{`We found no email addresses. ${page} shows other ways to reach them.`}</GreyNote>
  );
}
