"use client";

import { useCallback } from "react";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { sessionStore, signIn } from "@/lib/ledger/session";
import { begin } from "@/lib/ledger/setup-begin";
import { setupStore } from "@/lib/ledger/setup-store";

import { stepHref } from "./use-setup-nav";

/** Signs the person in and goes on with what they asked for before that. */
export function useEnter() {
  const router = useRouter();
  return useCallback(
    (email: string) => {
      signIn(email);
      const { text, picked, file } = setupStore.get();
      const latest = sessionStore.get().started.at(-1);
      if (text.trim() || file) {
        const result = begin({ text, picked, file }, email, Date.now());
        router.replace(
          result.started ? stepHref("live", result.started) : stepHref("say", picked, result.why),
        );
        return;
      }
      router.replace(latest ? pageHref(latest, "home") : stepHref("say", picked));
    },
    [router],
  );
}
