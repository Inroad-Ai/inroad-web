"use client";

import Link from "next/link";

import { briefStore, inBrief } from "@/lib/ledger/own-brief";
import { pageHref } from "@/lib/ledger/routes";
import type { Thread } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { moveTo, noteId } from "@/lib/ledger/work-keep";
import { MAIN, threadCompany, threadQuote } from "@/lib/ledger/work-threads";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** Puts what they said in the brief, with their name. */
export function ReplyBrief({ id, thread }: { id: string; thread: Thread }) {
  const added = inBrief(useStore(briefStore), noteId(id));
  const card = { id: id === MAIN ? "farah-nadeem" : id, name: thread.who };
  const quote = threadQuote(thread);
  const source = `${thread.who}, ${threadCompany(thread)}`;
  return (
    <section className="bxs addb">
      <div className="f1">
        <Icon name="file" size={18} />
        <div>
          <b>{added ? "In your brief, with the name" : "Add to your brief"}</b>
          <small>
            “{quote}” {source}
          </small>
        </div>
      </div>
      {added ? (
        <div className="rw nw0">
          <Link className="b s" href={pageHref("map", "brief")}>
            See it there
          </Link>
          <Button small look="quiet" onClick={() => moveTo("map", card, "answered")}>
            Take it out
          </Button>
        </div>
      ) : (
        <Button
          small
          icon="plus"
          onClick={() => showToast("It is in your brief", moveTo("map", card, "in-your-brief"))}
        >
          Add it with the name
        </Button>
      )}
    </section>
  );
}
