"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { clearTokens } from "@/lib/auth-native/browser";
import { MOCK_MODE } from "@/lib/mock/config";
import { PERSONAS, TEST_NOTES } from "@/lib/mock/fixtures/personas";
import { ALL_ACTIONS } from "@/lib/workspace/actions";
import { resetWorkspace } from "@/lib/workspace/store";
import { loadState, resetState, saveState, type MockFlags } from "@/lib/mock/store";

const FLAGS: [keyof MockFlags, string][] = [
  ["linkExpired", "Next link is expired"],
  ["lookupDown", "Lookup service down"],
  ["slow", "Slow network"],
  ["dataError", "Screens fail to load"],
];

/** Floating tester controls. Only rendered while the API is mocked. */
export function MockPanel() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [flags, setFlags] = useState<MockFlags | null>(null);

  useEffect(() => {
    if (open) setFlags({ ...loadState().flags });
  }, [open]);

  if (!MOCK_MODE) return null;

  function toggle(key: keyof MockFlags) {
    const state = loadState();
    state.flags[key] = !state.flags[key];
    saveState();
    setFlags({ ...state.flags });
  }

  function reset() {
    resetState();
    resetWorkspace();
    clearTokens();
    window.localStorage.removeItem("inroad:last-user");
    window.sessionStorage.clear();
    window.location.assign("/login");
  }

  function switchTo(email: string) {
    clearTokens();
    window.sessionStorage.setItem("inroad:pending-email", JSON.stringify({ email, mode: "login" }));
    router.push("/login");
  }

  return (
    <div className="fixed right-0 top-16 z-50 flex items-start gap-1 text-xs">
      {open ? (
        <div className="max-h-[calc(100vh-5rem)] w-72 overflow-auto rounded-md border border-line-strong bg-surface p-3 shadow-card">
          <p className="font-mono text-2xs uppercase tracking-wide text-ink-muted">Mock mode</p>
          <p className="mt-2 font-sans-semibold text-ink">Test accounts</p>
          <ul className="mt-1 max-h-40 overflow-auto">
            {PERSONAS.map((p) => (
              <li key={p.email}>
                <button
                  type="button"
                  onClick={() => switchTo(p.email)}
                  title={TEST_NOTES[p.email]}
                  className="w-full rounded-sm px-1.5 py-1 text-left text-ink hover:bg-surface-raised"
                >
                  <span className="block truncate">{p.email}</span>
                  <span className="block text-2xs text-ink-muted">{TEST_NOTES[p.email]}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 font-sans-semibold text-ink">Conditions</p>
          {flags
            ? FLAGS.map(([key, label]) => (
                <label key={key} className="mt-1 flex items-center gap-2 text-ink">
                  <input type="checkbox" checked={flags[key]} onChange={() => toggle(key)} />
                  {label}
                </label>
              ))
            : null}
          {ALL_ACTIONS.length > 0 ? (
            <>
              <p className="mt-3 font-sans-semibold text-ink">Scenarios</p>
              {ALL_ACTIONS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  title={a.hint}
                  onClick={() => a.run()}
                  className="mt-1 block w-full rounded-sm border border-line-strong px-2 py-1 text-left text-ink hover:bg-surface-raised"
                >
                  {a.label}
                </button>
              ))}
            </>
          ) : null}
          <p className="mt-3 font-sans-semibold text-ink">Jump to onboarding</p>
          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => router.push(`/onboarding?step=${n}`)}
                className="h-7 w-7 rounded-sm border border-line-strong text-ink hover:bg-surface-raised"
              >
                {n}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-3 w-full rounded-sm border border-line-strong py-1.5 text-ink hover:bg-surface-raised"
          >
            Reset all mock data
          </button>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="rounded-l-md bg-ink px-2 py-3 font-mono text-on-ink [writing-mode:vertical-rl]"
      >
        Mock
      </button>
    </div>
  );
}
