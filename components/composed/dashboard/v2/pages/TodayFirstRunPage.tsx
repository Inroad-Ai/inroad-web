"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Notice } from "@/components/ui/Notice";
import { ApiError, startMatchRun } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";

import { Btn } from "../kit";

export function TodayFirstRunPage({ name }: { name?: string | null }) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  async function findCompanies() {
    setStarting(true);
    setError("");
    try {
      const token = await ensureValidAccessToken();
      if (!token) {
        setError("Your session expired. Sign in again to run this.");
        return;
      }
      // Reuses a search already running instead of starting a second one.
      await startMatchRun(token);
      router.push("/research");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start the search. Try again.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <div className="muted sm" style={{ marginBottom: 10 }}>
        {name ? `Welcome, ${name}` : "Welcome"}
      </div>
      <h1 className="t" style={{ fontSize: 40 }}>
        Let&apos;s find your first inroad.
      </h1>
      <div className="sub">
        Inroad searches for companies that fit the profile you saved, then researches each one. You
        can leave the page while it runs.
      </div>

      <div className="row wrap" style={{ gap: 16, marginTop: 36 }}>
        <Btn kind="p lg" icon="arrow" end onClick={findCompanies} disabled={starting}>
          {starting ? "Starting..." : "Find companies for me"}
        </Btn>
        <span className="muted sm">Usually under a minute for the first matches</span>
      </div>
      {error ? <Notice className="mt-4">{error}</Notice> : null}
    </div>
  );
}
