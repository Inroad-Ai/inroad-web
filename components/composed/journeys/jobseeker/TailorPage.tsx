"use client";

import { useEffect, useState } from "react";

import { Block } from "@/components/composed/journeys/company/parts";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Textarea } from "@/components/ui/Textarea";
import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import {
  readTailoring,
  startTailoring,
  type JobStep,
  type Tailoring,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { useCompany } from "@/lib/data/companies";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";
import type { ProvenanceKind } from "@/lib/workspace/types";
import { downloadWord, printLines } from "./tailored-files";

interface TailorRequirement {
  req: string;
  you: "Strong" | "Some" | "Missing";
  evidence: string;
  source: ProvenanceKind;
}
interface TailorChange {
  id: string;
  where: string;
  before: string;
  after: string;
}
interface TailorData {
  role: string;
  requirements: TailorRequirement[];
  changes: TailorChange[];
}

interface TailorState {
  accepted: Record<string, string>;
  gaps: Record<string, "used" | "left">;
}
const NO_STATE: TailorState = { accepted: {}, gaps: {} };

function Body({ id, name, data }: { id: string; name: string; data: TailorData }) {
  const [state, setState] = useUserState<TailorState>(`js:tailor:${id}`, NO_STATE);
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

  const fileLines = () => [
    `Tailored resume notes for ${name}, ${data.role}`,
    "",
    ...accepted.map((c) => `${c.where}: ${state.accepted[c.id]}`),
    "",
    "Your main resume was not changed.",
  ];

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
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-sans-semibold text-ink">Your version for {name}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {data.role}. Your main resume never changes. Edits live only in this copy.
          </p>
        </div>
        <Button href={`/companies/${id}`} variant="quiet" size="sm">
          Open job
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-base font-sans-semibold text-ink">What {name} asks for</h2>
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
                        {r.you !== "Missing" ? (
                          <>
                            {r.evidence} <Provenance kind={r.source} />
                          </>
                        ) : gap === "used" ? (
                          <>
                            You told us you have used it. <Provenance kind="told" />
                          </>
                        ) : (
                          "Not on your resume"
                        )}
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
          <h2 className="text-base font-sans-semibold text-ink">Suggested changes</h2>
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
            <div className="flex flex-wrap gap-2">
              <Button
                variant="quiet"
                size="sm"
                onClick={() => {
                  downloadWord(`tailored-resume-${id}.docx`, fileLines());
                  setSaved(true);
                }}
              >
                Download Word file
              </Button>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => printLines(`tailored-resume-${id}`, fileLines())}
              >
                Save as PDF
              </Button>
            </div>
            <p role="status" className="mt-2 text-xs text-ink-muted">
              {saved
                ? "Downloaded as a Word file."
                : `${accepted.length} of ${changes.length} changes accepted. Only accepted changes are in the file.`}
            </p>
          </Block>
        </section>
      </div>
    </div>
  );
}

const POLL_MS = 1_500;

/** inroad-agents writes the tailoring in the background; this follows it. */
function LiveTailor({ id }: { id: string }) {
  const company = useCompany(id);
  const [found, setFound] = useState<Tailoring | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<JobStep[]>([]);
  // The selected goal travels as a request header, set once goals load; a
  // request before that would be read against the default goal.
  const { active, goalsLoaded } = useGoals();
  const goalId = goalsLoaded ? (active?.id ?? null) : null;

  useEffect(() => {
    if (!goalId) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void (async () => {
      try {
        const token = await requireAccessToken();
        let job = await startTailoring(id, null, token);
        while (!stop && job.status === "running") {
          await new Promise((r) => (timer = setTimeout(r, POLL_MS)));
          job = await readTailoring(job.job_id, await requireAccessToken());
          if (!stop) setSteps(job.steps ?? []);
        }
        if (!stop) setFound(job);
      } catch {
        if (!stop) setError("Could not tailor your resume. Try again in a moment.");
      }
    })();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [id, goalId]);

  const name = company.status === "ready" && company.data ? company.data.name : "this company";
  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (found?.status === "failed") {
    return found.error === "no_resume" ? (
      <EmptyBlock
        title="Add your resume first"
        action={
          <Button href="/resume" variant="quiet" size="sm">
            Add your resume
          </Button>
        }
      >
        Tailoring works from the words on your resume, and nothing is invented.
      </EmptyBlock>
    ) : (
      <p className="text-sm text-danger">Could not tailor your resume. Try again in a moment.</p>
    );
  }
  if (!found?.result) {
    return (
      <LiveSteps
        title={`Tailoring your resume for ${name}`}
        intro="Every suggestion is checked against the words on your resume. About half a minute."
        steps={steps}
        working
      />
    );
  }
  const r = found.result;
  const data: TailorData = {
    role: r.role,
    requirements: r.requirements.map((q) => ({ ...q, source: "told" })),
    changes: r.changes.map((c, i) => ({ id: `c${i}`, ...c })),
  };
  return <Body id={id} name={name} data={data} />;
}

export function TailorPanel({ id }: { id: string }) {
  return <LiveTailor id={id} />;
}
