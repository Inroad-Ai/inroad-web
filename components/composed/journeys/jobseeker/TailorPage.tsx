"use client";

import { useState } from "react";

import { Block } from "@/components/composed/journeys/company/parts";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Textarea } from "@/components/ui/Textarea";
import { companyById } from "@/lib/workspace/fixtures";
import {
  TAILOR,
  type TailorChange,
  type TailorData,
  type TailorRequirement,
} from "@/lib/workspace/fixtures/jobseeker";
import { useUserState } from "@/lib/workspace/store";
import type { Company } from "@/lib/workspace/types";

interface TailorState {
  accepted: Record<string, string>;
  gaps: Record<string, "used" | "left">;
}
const NO_STATE: TailorState = { accepted: {}, gaps: {} };

/** A plain version for companies without a hand-written one. */
function fallback(company: Company): TailorData {
  const role = company.roles[0]?.title ?? "the role you are interested in";
  return {
    role,
    requirements: [
      ...(company.matched ?? []).map<TailorRequirement>((m) => ({
        req: m,
        you: "Strong",
        evidence: `${m} is on your resume.`,
        source: "told",
      })),
      ...(company.missing ?? []).map<TailorRequirement>((m) => ({
        req: m,
        you: "Missing",
        evidence: `${m} is not on your resume.`,
        source: "verified",
      })),
    ],
    changes: [
      {
        id: "fb-1",
        where: "Summary",
        before: "Backend engineer with 4 years of experience in logistics software.",
        after: `Backend engineer with 4 years of Go and Postgres, interested in ${company.name} and ${company.oneLiner.toLowerCase()}`,
      },
    ],
  };
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function Body({ company }: { company: Company }) {
  const data = TAILOR[company.id] ?? fallback(company);
  const [state, setState] = useUserState<TailorState>(`js:tailor:${company.id}`, NO_STATE);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);

  const usedChanges: TailorChange[] = data.requirements
    .filter((r) => r.you === "Missing" && state.gaps[r.req] === "used")
    .map((r) => ({
      id: `gap-${r.req}`,
      where: "Skills",
      before: "Skills as they are now",
      after: `Add ${r.req}, which you told us you have used`,
    }));
  const changes = [...data.changes, ...usedChanges];
  const accepted = changes.filter((c) => state.accepted[c.id] !== undefined);

  function setGap(req: string, v: "used" | "left") {
    setState({ ...state, gaps: { ...state.gaps, [req]: v } });
  }
  function accept(id: string, text: string) {
    setState({ ...state, accepted: { ...state.accepted, [id]: text } });
  }
  function undo(id: string) {
    const rest = { ...state.accepted };
    delete rest[id];
    setState({ ...state, accepted: rest });
  }

  return (
    <div>
      <PageTitle
        title={`Tailor for ${company.name}`}
        sub={`${data.role}. Your main resume never changes. Edits live only in this copy.`}
        actions={
          <Button href={`/companies/${company.id}`} variant="quiet" size="sm">
            Back to company
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-lg text-ink">What they ask for</h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[24rem] text-left text-sm">
              <thead className="text-xs text-ink-muted">
                <tr>
                  <th className="py-2 pr-3 font-sans-semibold">Requirement</th>
                  <th className="py-2 pr-3 font-sans-semibold">You</th>
                  <th className="py-2 font-sans-semibold">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.requirements.map((r) => {
                  const gap = state.gaps[r.req];
                  const you = r.you === "Missing" && gap === "used" ? "Some" : r.you;
                  return (
                    <tr key={r.req} className="align-top">
                      <td className="py-2 pr-3 text-ink">{r.req}</td>
                      <td className="py-2 pr-3">
                        <Badge
                          tone={you === "Strong" ? "success" : you === "Some" ? "amber" : "rose"}
                          dot
                        >
                          {you}
                        </Badge>
                      </td>
                      <td className="py-2 text-ink-muted">
                        {r.you === "Missing" && gap === "used"
                          ? "You told us you have used it."
                          : r.evidence}{" "}
                        <Provenance
                          kind={r.you === "Missing" && gap === "used" ? "told" : r.source}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {data.requirements
            .filter((r) => r.you === "Missing")
            .map((r) => (
              <div key={r.req} className="mt-4 rounded-md border border-line-strong p-4">
                <p className="text-sm font-sans-semibold text-ink">Gap: {r.req}</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {state.gaps[r.req] === "used"
                    ? "Added as a suggestion on the right. It is only claimed once you accept it."
                    : state.gaps[r.req] === "left"
                      ? "Left out. Nothing about it will be added."
                      : "It is not on your resume. Say so only if it is true."}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant={state.gaps[r.req] === "used" ? "primary" : "quiet"}
                    size="xs"
                    onClick={() => setGap(r.req, "used")}
                  >
                    I have used it
                  </Button>
                  <Button
                    variant={state.gaps[r.req] === "left" ? "primary" : "quiet"}
                    size="xs"
                    onClick={() => setGap(r.req, "left")}
                  >
                    Leave it
                  </Button>
                </div>
              </div>
            ))}
        </section>

        <section>
          <h2 className="font-serif text-lg text-ink">Resume changes</h2>
          <ul className="mt-2 space-y-3">
            {changes.map((c) => {
              const done = state.accepted[c.id];
              return (
                <li key={c.id} className="rounded-md border border-line p-4 text-sm">
                  <p className="text-xs font-sans-semibold text-ink-muted">{c.where}</p>
                  <p className="mt-1 text-ink-muted">
                    <span className="font-sans-semibold">Before: </span>
                    {c.before}
                  </p>
                  <p className="mt-1 text-ink">
                    <span className="font-sans-semibold">After: </span>
                    {done ?? c.after}
                  </p>
                  {editing === c.id ? (
                    <div className="mt-2">
                      <Textarea
                        aria-label="Edit the change"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                      />
                      <div className="mt-2 flex gap-2">
                        <Button
                          size="xs"
                          onClick={() => {
                            accept(c.id, draft.trim() || c.after);
                            setEditing(null);
                          }}
                        >
                          Save and accept
                        </Button>
                        <Button variant="ghost" size="xs" onClick={() => setEditing(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {done !== undefined ? (
                        <>
                          <Badge tone="success" dot>
                            Accepted
                          </Badge>
                          <Button variant="ghost" size="xs" onClick={() => undo(c.id)}>
                            Undo
                          </Button>
                        </>
                      ) : (
                        <Button size="xs" onClick={() => accept(c.id, c.after)}>
                          Accept
                        </Button>
                      )}
                      <Button
                        variant="quiet"
                        size="xs"
                        onClick={() => {
                          setDraft(done ?? c.after);
                          setEditing(c.id);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <Block title="Download" className="mt-6">
            <Button
              variant="quiet"
              size="sm"
              onClick={() => {
                const body = [
                  `Tailored resume notes for ${company.name}, ${data.role}`,
                  "",
                  ...accepted.map((c) => `${c.where}: ${state.accepted[c.id]}`),
                  "",
                  "Your main resume was not changed.",
                ].join("\n");
                download(`tailored-resume-${company.id}.txt`, body);
                setSaved(true);
              }}
            >
              Download tailored resume
            </Button>
            <p role="status" className="mt-2 text-xs text-ink-muted">
              {saved
                ? "Downloaded as a text file."
                : `${accepted.length} of ${changes.length} changes accepted. Only accepted changes are in the file.`}
            </p>
          </Block>
        </section>
      </div>
    </div>
  );
}

export function TailorPage({ id }: { id: string }) {
  const company = companyById(id);
  return (
    <Screen what="the tailoring page">
      {company ? (
        <Body key={company.id} company={company} />
      ) : (
        <EmptyBlock
          title="We could not find this company"
          action={
            <Button href="/companies" variant="quiet" size="sm">
              Back to companies
            </Button>
          }
        >
          Open a company first, then choose Tailor your resume.
        </EmptyBlock>
      )}
    </Screen>
  );
}
