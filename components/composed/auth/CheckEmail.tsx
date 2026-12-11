"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { requestMagicLink } from "@/lib/api-client/client";
import { PENDING_EMAIL_KEY } from "@/lib/auth-flow";
import { MOCK_MODE } from "@/lib/mock/config";
import { loadState } from "@/lib/mock/store";

import { AuthHeading } from "./AuthHeading";

interface Pending {
  email: string;
  mode: "signup" | "login";
}

export function CheckEmail() {
  const router = useRouter();
  const [pending, setPending] = useState<Pending | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const raw = window.sessionStorage.getItem(PENDING_EMAIL_KEY);
    setPending(raw ? (JSON.parse(raw) as Pending) : null);
  }, []);

  if (pending === undefined) return null;
  if (!pending) {
    return (
      <div className="grid justify-items-center gap-5">
        <AuthHeading title="Start from the beginning">
          We lost track of which address to use.
        </AuthHeading>
        <Button href="/signup">Go to sign up</Button>
      </div>
    );
  }

  async function resend() {
    if (!pending) return;
    setBusy(true);
    setNote(null);
    try {
      await requestMagicLink(pending.email, pending.mode);
      setNote("A new link is on its way.");
    } catch {
      setNote("We could not send that. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  function openLink() {
    const link = loadState().link;
    router.push(link ? `/auth/magic?token=${encodeURIComponent(link.token)}` : "/auth/magic");
  }

  return (
    <div className="grid justify-items-center gap-6">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-raised text-ink">
        <Ic n="mail" size="l" />
      </span>
      <AuthHeading title="Check your email">
        We sent a sign-in link to <strong className="text-ink">{pending.email}</strong>. The link
        expires in 15 minutes.
      </AuthHeading>
      {MOCK_MODE ? (
        <Button onClick={openLink} size="lg">
          Open the link
        </Button>
      ) : null}
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="quiet" loading={busy} onClick={resend}>
          Resend link
        </Button>
        <Button variant="quiet" href="/signup">
          Use Google instead
        </Button>
      </div>
      {note ? <Notice tone="neutral">{note}</Notice> : null}
      <Link
        href={pending.mode === "signup" ? "/signup" : "/login"}
        className="text-sm text-ink-muted underline underline-offset-4"
      >
        Wrong email? Go back
      </Link>
    </div>
  );
}
