"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ApiError, verifyMagicLink } from "@/lib/api-client/client";
import { finishSignIn, PENDING_EMAIL_KEY } from "@/lib/auth-flow";
import { getAccessToken } from "@/lib/auth-native/browser";

import { AuthHeading } from "./AuthHeading";
import { EmailEntry } from "./EmailEntry";

type View = "working" | "expired" | "invalid";

export function MagicSignIn() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [view, setView] = useState<View>("working");
  // Strict mode runs effects twice and a link works once.
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!token) {
      setView("invalid");
      return;
    }
    verifyMagicLink(token)
      .then(finishSignIn)
      .then((path) => {
        window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
        router.replace(path);
        router.refresh();
      })
      .catch((caught) => {
        // A refresh after signing in reuses a spent link. The person is already in.
        if (getAccessToken()) {
          router.replace("/overview");
          return;
        }
        setView(
          caught instanceof ApiError && caught.code === "link_expired" ? "expired" : "invalid",
        );
      });
  }, [token, router]);

  if (view === "working") {
    return (
      <div className="grid justify-items-center gap-4" role="status">
        <AuthHeading eyebrow="One moment" isLive title="Signing you in" />
        <Skeleton className="h-3 w-40" />
      </div>
    );
  }

  if (view === "expired") {
    const raw =
      typeof window === "undefined" ? null : window.sessionStorage.getItem(PENDING_EMAIL_KEY);
    const pending = raw ? (JSON.parse(raw) as { email: string }) : null;
    return (
      <div className="grid gap-6 text-left">
        <AuthHeading title="This link has expired">
          Links work for 15 minutes. Send yourself a new one.
        </AuthHeading>
        <EmailEntry mode="login" initialEmail={pending?.email ?? ""} />
      </div>
    );
  }

  return (
    <div className="grid justify-items-center gap-5">
      <AuthHeading title="This link did not work">
        It may have been used already. Request a new one to continue.
      </AuthHeading>
      <Button href="/login">Back to sign in</Button>
    </div>
  );
}
