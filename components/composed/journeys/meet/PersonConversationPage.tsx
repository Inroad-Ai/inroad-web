"use client";

import { useParams } from "next/navigation";

import { Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMeetPerson } from "@/hooks/useMeetPerson";

import { BackButton } from "./BackButton";
import { CallTime } from "./CallTime";
import { ConversationHead } from "./ConversationHead";
import { MeetGate } from "./MeetGate";
import { PersonGate } from "./PersonGate";
import { ReplyHelper } from "./ReplyHelper";

const loading = (
  <div aria-busy="true" aria-label="Loading" className="grid gap-6 xl:grid-cols-reply xl:gap-10">
    <div className="space-y-3">
      <Skeleton className="h-24 w-full rounded-card" />
      <Skeleton className="h-24 w-full rounded-card" />
    </div>
    <Skeleton className="h-72 w-full rounded-card" />
  </div>
);

export function PersonConversationPage() {
  const { personId } = useParams<{ personId: string }>();
  const found = useMeetPerson(personId);
  return (
    <Screen>
      <PageHeader
        title={found?.name ?? "Conversation"}
        icon={<BackButton />}
        actions={
          found ? (
            <Button
              href={`/contacts/${found.id}`}
              variant="quiet"
              size="sm"
              className="border-solid max-sm:h-11 max-sm:w-11"
              icon={<Ic n="clock" />}
            >
              <span className="max-sm:sr-only">See the whole story</span>
            </Button>
          ) : null
        }
      />
      <MeetGate>
        {(goal) => (
          <PersonGate goalId={goal.id} personId={personId} loading={loading}>
            {(person) => (
              <div key={person.id}>
                <ConversationHead person={person} goalId={goal.id} />
                <ReplyHelper person={person} goalId={goal.id}>
                  <CallTime key={person.id} person={person} goalId={goal.id} />
                </ReplyHelper>
              </div>
            )}
          </PersonGate>
        )}
      </MeetGate>
    </Screen>
  );
}
