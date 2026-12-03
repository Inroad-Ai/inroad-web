"use client";

import { USUAL_SCAN_SENTENCE } from "@/lib/match-scan";

import { FindCompaniesActions } from "../../research/FindCompaniesActions";

export function TodayFirstRunPage({ name }: { name?: string | null }) {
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

      <div style={{ marginTop: 36 }}>
        <FindCompaniesActions size="lg">
          <span className="muted sm">{USUAL_SCAN_SENTENCE}</span>
        </FindCompaniesActions>
      </div>
    </div>
  );
}
