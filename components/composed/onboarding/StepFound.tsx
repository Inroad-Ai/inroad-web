"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Provenance, type ProvenanceKind } from "@/components/ui/Provenance";
import { Skeleton } from "@/components/ui/Skeleton";
import { parseResume, readOnboardingLink } from "@/lib/api-client/client";
import { detectLink } from "@/lib/onboarding-links";
import { ROW_LABELS } from "@/lib/onboarding/intake";
import type { OnboardingDraft, PrefillRow } from "@/lib/api-client/pending-paths";

export type LookupState = "loading" | "found" | "thin" | "nothing" | "down";

const BASE_KEYS: PrefillRow["key"][] = [
  "company",
  "role",
  "location",
  "linkedin",
  "github",
  "website",
];

const SOURCE: Record<PrefillRow["source"], ProvenanceKind> = {
  public: "public",
  connected: "connected",
  told: "told",
  unknown: "unknown",
};

export function splitFullName(name: string | null): [string, string] {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return [parts[0] ?? "", parts.slice(1).join(" ")];
}

const joinName = (first: string, last: string) => `${first.trim()} ${last.trim()}`.trim();

export function StepFound({
  lookup,
  draft,
  token,
  onChange,
  onThin,
  onRetry,
  onAbout,
}: {
  lookup: LookupState;
  draft: OnboardingDraft;
  token: string | null;
  onChange: (rows: PrefillRow[], name: string | null) => void;
  onThin: (company: string) => void;
  onRetry: () => void;
  onAbout?: (about: string) => void;
}) {
  const [editing, setEditing] = useState<PrefillRow["key"] | null>(null);
  const [value, setValue] = useState("");
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [company, setCompany] = useState("");
  const [resume, setResume] = useState<string | null>(null);
  const [resumeBusy, setResumeBusy] = useState(false);
  const [linkBusy, setLinkBusy] = useState(false);

  const [first, setFirst] = useState(() => splitFullName(draft.name)[0]);
  const [last, setLast] = useState(() => splitFullName(draft.name)[1]);

  // Pick up a name that arrives later, such as from the lookup or a pasted link.
  useEffect(() => {
    if (joinName(first, last) !== (draft.name ?? "")) {
      const [f, l] = splitFullName(draft.name);
      setFirst(f);
      setLast(l);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.name]);

  function setName(nextFirst: string, nextLast: string) {
    setFirst(nextFirst);
    setLast(nextLast);
    onChange(draft.rows, joinName(nextFirst, nextLast) || null);
  }

  const byKey = new Map(draft.rows.map((row) => [row.key, row]));
  const keys = [
    ...BASE_KEYS,
    ...draft.rows.map((r) => r.key).filter((k) => !BASE_KEYS.includes(k)),
  ];

  function setRow(key: PrefillRow["key"], next: string | null, source: PrefillRow["source"]) {
    const rest = draft.rows.filter((row) => row.key !== key);
    onChange(next ? [...rest, { key, value: next, source, basis: "told" }] : rest, draft.name);
  }

  function commit() {
    if (editing) setRow(editing, value.trim() || null, "told");
    setEditing(null);
  }

  async function addLink() {
    const found = detectLink(link);
    if (!found) {
      setLinkError(
        "That does not look like a link we know. Try a GitHub, YouTube, X, Threads or website address.",
      );
      return;
    }
    setLinkError(null);
    const pasted = link;
    const own: PrefillRow = { key: found.key, value: found.value, source: "told", basis: "told" };
    const kept = draft.rows.filter((row) => row.key !== found.key);
    setLink("");
    if (!token) {
      onChange([...kept, own], draft.name);
      return;
    }
    setLinkBusy(true);
    try {
      const read = await readOnboardingLink(pasted, token);
      const filled = read.rows.filter(
        (row) => !kept.some((k) => k.key === row.key) && row.key !== found.key,
      );
      onChange([...kept, own, ...filled], draft.name || read.name || null);
      if (read.about) onAbout?.(read.about);
    } catch {
      onChange([...kept, own], draft.name);
    } finally {
      setLinkBusy(false);
    }
  }

  async function uploadResume(file: File | undefined) {
    if (!file || !token) return;
    setResumeBusy(true);
    setResume(null);
    try {
      const parsed = await parseResume(file, token);
      // Only the name and place are kept here; the rest is added on Your resume.
      const location = byKey.get("location")?.value ? null : parsed.location;
      const [nextFirst, nextLast] = splitFullName(parsed.full_name ?? null);
      const named = !first.trim() && !last.trim() && Boolean(nextFirst);
      if (named) {
        setFirst(nextFirst);
        setLast(nextLast);
      }
      if (named || location) {
        const rows: PrefillRow[] = location
          ? [
              ...draft.rows.filter((row) => row.key !== "location"),
              { key: "location", value: location, source: "told", basis: "told" },
            ]
          : draft.rows;
        onChange(rows, named ? joinName(nextFirst, nextLast) : draft.name);
      }
      setResume(
        `Read ${file.name}. Setup keeps only your name and location. ` +
          "To use your roles and skills, add it on Your resume later.",
      );
    } catch {
      setResume("We could not read that file. You can carry on without it.");
    } finally {
      setResumeBusy(false);
    }
  }

  if (lookup === "loading") {
    return (
      <div className="grid max-w-2xl gap-4" role="status" aria-label="Looking you up">
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-20 w-full rounded-md" />
        <Skeleton className="h-20 w-full rounded-md" />
      </div>
    );
  }

  const heading =
    lookup === "nothing"
      ? "We could not find public information for this email. Tell us about yourself."
      : lookup === "down"
        ? "Setting up is slower than usual. Tell us about yourself and carry on."
        : "Here is what we found. Is this you?";

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section>
        <h1 className="max-w-xl text-balance text-3xl font-sans-bold tracking-tight text-ink">
          {heading}
        </h1>

        <div className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="first-name">
            <Input
              id="first-name"
              autoComplete="given-name"
              value={first}
              onChange={(e) => setName(e.target.value, last)}
            />
          </Field>
          <Field label="Last name" htmlFor="last-name">
            <Input
              id="last-name"
              autoComplete="family-name"
              value={last}
              onChange={(e) => setName(first, e.target.value)}
            />
          </Field>
        </div>

        {lookup === "found" || lookup === "thin" ? (
          <>
            {lookup === "thin" ? (
              <form
                className="mt-6 grid max-w-md gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (company.trim()) onThin(company.trim());
                }}
              >
                <label htmlFor="where" className="text-sm font-sans-semibold text-ink">
                  Where do you work?
                </label>
                <div className="flex gap-2">
                  <Input id="where" value={company} onChange={(e) => setCompany(e.target.value)} />
                  <Button type="submit" disabled={!company.trim()}>
                    Look up
                  </Button>
                </div>
              </form>
            ) : null}
            <ul className="mt-6 divide-y divide-line rounded-card border border-line bg-surface shadow-sm">
              {keys.map((key) => {
                const row = byKey.get(key);
                const isEditing = editing === key;
                return (
                  <li key={key} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <span className="w-24 shrink-0 text-sm text-ink-muted">{ROW_LABELS[key]}</span>
                    {isEditing ? (
                      <form
                        className="flex min-w-0 flex-1 gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          commit();
                        }}
                      >
                        <Input
                          autoFocus
                          aria-label={ROW_LABELS[key]}
                          value={value}
                          onChange={(e) => setValue(e.target.value)}
                        />
                        <Button type="submit" size="sm">
                          Save
                        </Button>
                      </form>
                    ) : (
                      <>
                        <span className="min-w-0 flex-1 truncate text-sm text-ink">
                          {row?.value ?? <span className="text-ink-faint">Not found</span>}
                        </span>
                        <Provenance kind={row?.value ? SOURCE[row.source] : "unknown"} />
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => {
                            setValue(row?.value ?? "");
                            setEditing(key);
                          }}
                        >
                          {row?.value ? "Edit" : "Add"}
                        </Button>
                        {row?.value ? (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => setRow(key, null, "told")}
                          >
                            Remove
                          </Button>
                        ) : null}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        {lookup === "down" ? (
          <Notice tone="neutral" boxed className="mt-6 max-w-xl">
            Nothing was lost. Add your name and choose Continue, add links on the right, or{" "}
            <button type="button" className="underline" onClick={onRetry}>
              try the lookup again
            </button>
            .
          </Notice>
        ) : null}
      </section>

      <aside className="grid grid-cols-[minmax(0,1fr)] content-start gap-7 rounded-card bg-surface-raised p-5">
        <div>
          <h2 className="text-sm font-sans-semibold text-ink">Where this came from</h2>
          <p className="mt-2 text-sm text-ink-muted">
            Public pages that match your email address. Each line shows its source. Nothing here is
            shared with anyone.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-sans-semibold text-ink">Not right?</h2>
          <Button
            variant="quiet"
            size="sm"
            className="mt-2"
            onClick={() => onChange([], null)}
            disabled={draft.rows.length === 0}
          >
            Clear everything
          </Button>
        </div>
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            addLink();
          }}
        >
          <label htmlFor="own-link" className="text-sm font-sans-semibold text-ink">
            Add your own links
          </label>
          <Input
            id="own-link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="GitHub, YouTube, X, Threads or website"
          />
          <Button type="submit" variant="quiet" size="sm" disabled={!link.trim() || linkBusy}>
            {linkBusy ? "Reading" : "Add link"}
          </Button>
          {linkError ? <Notice size="xs">{linkError}</Notice> : null}
        </form>
        <div className="grid gap-2">
          <label htmlFor="resume" className="text-sm font-sans-semibold text-ink">
            Resume <span className="font-sans text-ink-muted">(optional)</span>
          </label>
          <input
            id="resume"
            type="file"
            accept=".pdf,.doc,.docx"
            disabled={resumeBusy || !token}
            onChange={(e) => uploadResume(e.target.files?.[0])}
            className="min-w-0 max-w-full text-sm text-ink-muted file:mr-3 file:rounded-sm file:border file:border-line-strong file:bg-surface file:px-3 file:py-1.5 file:text-sm file:text-ink"
          />
          {resumeBusy ? <p className="text-xs text-ink-muted">Reading your resume.</p> : null}
          {resume ? (
            <Notice tone="neutral" size="xs">
              {resume}
            </Notice>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
