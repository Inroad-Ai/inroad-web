"use client";

import { useParams } from "next/navigation";

import { Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useLiveReview } from "@/lib/data/review";
import { useGoals } from "@/lib/workspace/goals";
import { useMessages } from "@/lib/workspace/messages";

import { LiveThread } from "./LiveThread";
import { SentMails } from "./SentMails";

export function ThreadPage() {
  const { personId } = useParams<{ personId: string }>();
  const { threads } = useMessages();
  const { active } = useGoals();
  const t = threads.find((x) => x.personId === personId);
  const pending = useLiveReview().items.find((d) => d.person_id === personId);
  const editor = active?.journey === "founder" || !t || t.asSent.length === 0 || Boolean(pending);

  return (
    <Screen>
      <PageHeader
        title={t?.personName ?? "Conversation"}
        actions={
          <Button href="/messages?view=all" variant="quiet" size="sm">
            Back
          </Button>
        }
      />
      <div className={t ? "grid gap-8 lg:grid-cols-2" : ""}>
        {t ? <SentMails thread={t} /> : null}
        <div className="min-w-0">
          <LiveThread personId={personId} sequence={pending?.sequence_index ?? 0} editor={editor} />
        </div>
      </div>
    </Screen>
  );
}
