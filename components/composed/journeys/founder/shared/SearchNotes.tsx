"use client";

import { Button } from "@/components/ui/Button";
import type { FounderRun } from "@/lib/api-client/client";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { notesFor } from "@/lib/founder/more";
import type { ListName } from "@/lib/founder/searches";

import { DismissNote } from "./DismissNote";

const ABOUT_FINDERS = /hunter|apollo/i;

/** What a search wants the founder to know, each with a way to put it away. The one about email
 * finders goes by itself once one is connected. */
export function SearchNotes({
  run,
  list = "customers",
}: {
  run: FounderRun;
  /** The list the notes are shown above. */
  list?: ListName;
}) {
  const finders = useEmailFinders();
  const shown = notesFor(run, list).filter(
    (note) => !ABOUT_FINDERS.test(note) || (finders !== null && finders.length === 0),
  );
  if (!shown.length) return null;
  return (
    <div className="grid gap-2">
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
          <DismissNote key={note} id={`${run.run_id}:${note}`}>
            {note}
          </DismissNote>
        ),
      )}
    </div>
  );
}
