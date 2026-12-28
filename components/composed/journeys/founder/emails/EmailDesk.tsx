"use client";

import { useCallback, useRef, useState } from "react";

import { ProofLine } from "@/components/composed/conversation/ProofLine";
import { EvidenceColumn } from "@/components/composed/journeys/messages/EvidenceColumn";
import { FounderDraftEditor } from "@/components/composed/journeys/founder/live/FounderDraftEditor";
import type { FounderContact } from "@/lib/api-client/client";
import { useFounderProduct } from "@/lib/data/founder";
import {
  factsFound,
  splitFacts,
  theirProofs,
  yourProofs,
  type EmailProof,
} from "@/lib/founder/emails";

import { EmailProofs } from "./EmailProofs";

interface DeskProps {
  goalId: string;
  personId: string;
  sequence: number;
  onNext?: () => void;
  onHasMarks: (has: boolean) => void;
}

/** The proofs on the left and the letter on the right, for one of the founder's customers. */
function CustomerDesk({
  goalId,
  contact,
  sequence,
  onNext,
  onHasMarks,
}: Omit<DeskProps, "personId"> & { contact: FounderContact }) {
  const product = useFounderProduct({ goalId, productId: contact.product_id });
  const [picked, setPicked] = useState<string | null>(null);
  const [used, setUsed] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const report = useCallback(
    (ids: string) => {
      setUsed(ids);
      onHasMarks(ids !== "");
    },
    [onHasMarks],
  );

  const add = useRef<((quote: string) => void) | null>(null);
  const [canAdd, setCanAdd] = useState(false);
  const found = factsFound(contact);
  const { shown: theirs, unused } = splitFacts(theirProofs(contact), found, used);
  const yours = yourProofs(product.status === "ready" ? product.data.product : null);
  // Every found fact is looked for in the text, also the ones not beside it.
  const proofs: EmailProof[] = [
    ...found,
    ...theirs.filter((proof) => !found.some((fact) => fact.id === proof.id)),
    ...yours,
  ];
  const selected = picked ?? used.split(" ")[0] ?? null;

  return (
    <div ref={box} className="relative grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-5">
      <div className="min-w-0 max-lg:order-2 lg:col-span-2">
        <EmailProofs
          company={contact.customer.name}
          theirs={theirs}
          yours={yours}
          competitors={contact.competitors.map((c) => c.name)}
          selected={selected}
          onSelect={setPicked}
          unused={unused}
          onAdd={canAdd ? (fact) => add.current?.(fact.text) : undefined}
        />
      </div>
      <div className="min-w-0 lg:col-span-3">
        <FounderDraftEditor
          personId={contact.person_id}
          sequence={sequence}
          compact
          desk={{
            marks: {
              proofs,
              selected,
              onSelect: setPicked,
              onUsed: report,
              add,
              onCanAdd: setCanAdd,
            },
            onNext,
          }}
        />
      </div>
      <ProofLine within={box} id={selected} version={`${used}:${proofs.length}`} />
    </div>
  );
}

export function EmailDesk({
  contact,
  name,
  ...props
}: DeskProps & { contact?: FounderContact; name?: string }) {
  if (contact) return <CustomerDesk {...props} contact={contact} />;
  // Someone an older search found, with no customer record behind them.
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <EvidenceColumn personId={props.personId} name={name} />
      <div className="min-w-0">
        <FounderDraftEditor personId={props.personId} sequence={props.sequence} compact />
      </div>
    </div>
  );
}
