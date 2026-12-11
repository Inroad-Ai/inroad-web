"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { finishSignIn } from "@/lib/auth-flow";
import { PERSONAS } from "@/lib/mock/fixtures/personas";
import { MOCK_MODE } from "@/lib/mock/config";

import { AuthHeading } from "./AuthHeading";

/** Stands in for Google's account picker while the backend is mocked. */
export function GoogleMock() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!MOCK_MODE) router.replace("/login");
  }, [router]);

  async function pick(email: string) {
    setBusy(email);
    try {
      const [{ ensureUser, saveState }, { issueTokens }] = await Promise.all([
        import("@/lib/mock/store"),
        import("@/lib/mock/session"),
      ]);
      const user = ensureUser(email);
      saveState();
      const path = await finishSignIn(await issueTokens(user.id));
      router.replace(path);
      router.refresh();
    } catch {
      setError("Could not sign in with that account.");
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-5 text-left">
      <AuthHeading eyebrow="Mock Google" title="Choose an account">
        Test accounts only. Nothing leaves this browser.
      </AuthHeading>
      <ul className="grid gap-2">
        {PERSONAS.filter((p) => p.returning || p.email.startsWith("nothing")).map((p) => (
          <li key={p.email}>
            <button
              type="button"
              onClick={() => pick(p.email)}
              disabled={busy !== null}
              className="flex w-full items-center gap-3 rounded-md border border-line bg-surface p-3 text-left hover:bg-surface-raised disabled:opacity-60"
            >
              <Avatar name={p.name} />
              <span className="min-w-0">
                <span className="block text-sm font-sans-semibold text-ink">{p.name}</span>
                <span className="block truncate text-xs text-ink-muted">{p.email}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {error ? <Notice>{error}</Notice> : null}
      <Button variant="quiet" href="/signup">
        Cancel
      </Button>
    </div>
  );
}
