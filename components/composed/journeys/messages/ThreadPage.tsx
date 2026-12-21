"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { useMessages } from "@/lib/workspace/messages";

import { LiveThread } from "./LiveThread";

export function ThreadPage() {
  const { personId } = useParams<{ personId: string }>();
  const { threads } = useMessages();
  const t = threads.find((x) => x.personId === personId);
  return (
    <Screen>
      <PageTitle
        title={t ? t.personName : "Thread"}
        sub={
          t ? (
            <>
              {t.personRole}.{" "}
              <Link href="/messages" className="underline underline-offset-4">
                All messages
              </Link>
            </>
          ) : undefined
        }
      />
      <LiveThread personId={personId} />
    </Screen>
  );
}
