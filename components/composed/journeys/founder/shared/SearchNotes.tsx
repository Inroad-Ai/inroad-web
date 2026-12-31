"use client";

import { Button } from "@/components/ui/Button";
import { useEmailFinders } from "@/lib/data/use-email-rule";

import { DismissNote } from "./DismissNote";

const ABOUT_FINDERS = /hunter|apollo/i;

/** What a search wants the founder to know, each with a way to put it away. The one about email
 * finders goes by itself once one is connected. */
export function SearchNotes({ runId, notes }: { runId: string; notes?: string[] | null }) {
  const finders = useEmailFinders();
  const shown = (notes ?? []).filter(
    (note) => !ABOUT_FINDERS.test(note) || (finders !== null && finders.length === 0),
  );
  if (!shown.length) return null;
  return (
    <div className="mb-4 grid gap-2">
      {shown.map((note) =>
        ABOUT_FINDERS.test(note) ? (
          <DismissNote
            key={note}
            id="connect-finder"
            action={
              <Button href="/integrations" size="sm" variant="quiet">
                Connect
              </Button>
            }
          >
            Connect Hunter or Apollo and we look up the email of the people named here.
          </DismissNote>
        ) : (
          <DismissNote key={note} id={`${runId}:${note}`}>
            {note}
          </DismissNote>
        ),
      )}
    </div>
  );
}
