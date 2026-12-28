"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { teamText } from "@/lib/founder/calls";
import type { FounderCall } from "@/lib/founder/calls-api";

import { BackToDeals, CustomerGate } from "./CustomerGate";
import { HowItWent } from "./HowItWent";
import { MessageDialog } from "./MessageDialog";
import { WonView } from "./WonView";

function Done({ goalId, call }: { goalId: string; call: FounderCall }) {
  const { id } = useParams<{ id: string }>();
  const [telling, setTelling] = useState(false);
  const won = call.deal?.result === "won";
  return (
    <>
      <PageHeader
        title={call.company}
        icon={<BackToDeals />}
        actions={
          won ? (
            <Button
              type="button"
              variant="quiet"
              size="sm"
              className="border-solid max-sm:h-11 max-sm:w-11"
              icon={<Ic n="send" />}
              onClick={() => setTelling(true)}
            >
              <span className="max-sm:sr-only">Tell my team</span>
            </Button>
          ) : null
        }
      />
      {won ? (
        <WonView goalId={goalId} call={call} />
      ) : (
        <HowItWent
          key={call.person_id}
          goalId={goalId}
          call={call}
          prepHref={`/companies/${id}/prep`}
        />
      )}
      {telling ? (
        <MessageDialog
          title="Tell my team"
          text={teamText(call)}
          onClose={() => setTelling(false)}
        />
      ) : null}
    </>
  );
}

export function FounderDonePage() {
  return (
    <CustomerGate title="After the call">
      {(goalId, call) => <Done goalId={goalId} call={call} />}
    </CustomerGate>
  );
}
