"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { companyById } from "@/lib/workspace/fixtures";
import {
  CLINIC_IDS,
  PROJECT_INITIAL,
  PROJECT_KEY,
  PROJECT_RESULTS,
  PROJECT_STAGES,
  type ProjectDraft,
  type ProjectState,
} from "@/lib/workspace/fixtures/founder";
import { useUserState } from "@/lib/workspace/store";

function ProjectBody() {
  const [project, setProject] = useUserState<ProjectState>(PROJECT_KEY, PROJECT_INITIAL);
  const [editing, setEditing] = useState<ProjectDraft | null>(null);
  const [subject, setSubject] = useState("");
  const [task, setTask] = useState("");
  const [toLink, setToLink] = useState("");

  const update = (patch: Partial<ProjectState>) => setProject({ ...project, ...patch });
  const waiting = project.drafts.filter((d) => d.state === "waiting");
  const unlinked = CLINIC_IDS.filter((id) => !project.linked.includes(id));

  return (
    <div>
      <PageTitle
        title={project.name}
        sub={
          project.paused
            ? "Paused. Nothing new is researched or drafted until you resume."
            : "Running. Every message waits for your approval."
        }
        actions={
          <Button
            variant={project.paused ? "primary" : "quiet"}
            size="sm"
            onClick={() => update({ paused: !project.paused })}
          >
            {project.paused ? "Resume project" : "Pause project"}
          </Button>
        }
      />

      <ol className="mb-8 flex flex-wrap gap-2" aria-label="Project route">
        {PROJECT_STAGES.map((st, i) => (
          <li
            key={st.label}
            className="rounded-md border border-line px-3 py-2 text-sm"
            aria-label={`${st.label}: ${st.count}`}
          >
            <span className="text-ink-muted">{i + 1}. </span>
            <span className="text-ink">{st.label}</span>
            <span className="ml-2 font-sans-semibold text-ink">{st.count}</span>
          </li>
        ))}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section>
            <h2 className="font-serif text-xl text-ink">Waiting for you</h2>
            {waiting.length === 0 ? (
              <div className="mt-3">
                <EmptyBlock
                  title="Nothing waiting."
                  action={
                    <Button href="/companies?segment=dental" variant="quiet" size="sm">
                      Find more buyers
                    </Button>
                  }
                >
                  New drafts appear here for you to approve or edit.
                </EmptyBlock>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-line rounded-md border border-line">
                {waiting.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="font-sans-semibold text-ink">
                        {companyById(d.companyId)?.name}, {d.personName}
                      </p>
                      <p className="mt-1 text-sm text-ink-muted">{d.subject}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="xs"
                        onClick={() =>
                          update({
                            drafts: project.drafts.map((x) =>
                              x.id === d.id ? { ...x, state: "approved" } : x,
                            ),
                          })
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="xs"
                        variant="quiet"
                        onClick={() => {
                          setSubject(d.subject);
                          setEditing(d);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {project.drafts.some((d) => d.state === "approved") ? (
              <p role="status" className="mt-3 text-sm text-ink">
                {project.drafts.filter((d) => d.state === "approved").length} approved. Approved
                messages are sent from{" "}
                <Link href="/messages/review" className="underline underline-offset-4">
                  Review
                </Link>
                , and only when you press Send.
              </p>
            ) : null}
          </section>

          <section>
            <h2 className="font-serif text-xl text-ink">Results</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {PROJECT_RESULTS.map((r) => (
                <div key={r.label} className="rounded-md border border-line p-3">
                  <dt className="text-xs text-ink-muted">{r.label}</dt>
                  <dd className="mt-1 font-serif text-2xl text-ink">{r.count}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-ink-muted">
              Counts come from messages you sent and replies you recorded.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-ink">Notes</h2>
            <Textarea
              aria-label="Project notes"
              className="mt-3 min-h-32"
              value={project.notes}
              onChange={(e) => update({ notes: e.target.value })}
            />
            <p className="mt-1 text-xs text-ink-muted">Saved as you type. Only you see this.</p>
          </section>
        </div>

        <aside className="space-y-8">
          <section>
            <h2 className="font-serif text-xl text-ink">Tasks</h2>
            <ul className="mt-3 space-y-2">
              {project.tasks.map((t) => (
                <li key={t.id}>
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4"
                      checked={t.done}
                      onChange={(e) =>
                        update({
                          tasks: project.tasks.map((x) =>
                            x.id === t.id ? { ...x, done: e.target.checked } : x,
                          ),
                        })
                      }
                    />
                    <span className={t.done ? "text-ink-muted line-through" : "text-ink"}>
                      {t.text}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const text = task.trim();
                if (!text) return;
                update({ tasks: [...project.tasks, { id: `t-${Date.now()}`, text, done: false }] });
                setTask("");
              }}
            >
              <Input
                aria-label="New task"
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="Add a task"
              />
              <Button type="submit" size="sm" variant="quiet" disabled={!task.trim()}>
                Add
              </Button>
            </form>
          </section>

          <section>
            <h2 className="font-serif text-xl text-ink">Linked companies</h2>
            <ul className="mt-3 divide-y divide-line rounded-md border border-line">
              {project.linked.map((id) => (
                <li key={id} className="flex items-center justify-between gap-2 p-3 text-sm">
                  <Link href={`/companies/${id}`} className="text-ink underline underline-offset-4">
                    {companyById(id)?.name ?? id}
                  </Link>
                  <button
                    type="button"
                    className="text-xs text-ink-muted underline underline-offset-4"
                    onClick={() => update({ linked: project.linked.filter((x) => x !== id) })}
                  >
                    Unlink
                  </button>
                </li>
              ))}
              {project.linked.length === 0 ? (
                <li className="p-3 text-sm text-ink-muted">No companies linked.</li>
              ) : null}
            </ul>
            {unlinked.length > 0 ? (
              <div className="mt-3 flex gap-2">
                <Select
                  aria-label="Company to link"
                  value={toLink}
                  onChange={(e) => setToLink(e.target.value)}
                >
                  <option value="">Choose a company</option>
                  {unlinked.map((id) => (
                    <option key={id} value={id}>
                      {companyById(id)?.name}
                    </option>
                  ))}
                </Select>
                <Button
                  size="sm"
                  variant="quiet"
                  disabled={!toLink}
                  onClick={() => {
                    update({ linked: [...project.linked, toLink] });
                    setToLink("");
                  }}
                >
                  Link
                </Button>
              </div>
            ) : null}
            <div className="mt-3">
              <Badge tone="neutral">{project.linked.length} linked</Badge>
            </div>
          </section>
        </aside>
      </div>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title="Edit draft">
        {editing ? (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const clean = subject.trim();
              if (!clean) return;
              update({
                drafts: project.drafts.map((x) =>
                  x.id === editing.id ? { ...x, subject: clean } : x,
                ),
              });
              setEditing(null);
            }}
          >
            <Field label="Subject" htmlFor="draft-subject">
              <Input
                id="draft-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </Field>
            <p className="text-sm text-ink-muted">
              To edit the full message, open it in{" "}
              <Link href="/messages/review" className="underline underline-offset-4">
                Review
              </Link>
              .
            </p>
            <div className="flex gap-2">
              <Button type="submit" disabled={!subject.trim()}>
                Save subject
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}

export function ProjectPage() {
  const params = useParams<{ id: string }>();
  return (
    <Screen what="your project">
      {params.id === "p-1" ? (
        <ProjectBody />
      ) : (
        <EmptyBlock
          title="We could not find that project."
          action={
            <Button href="/projects/p-1" variant="quiet" size="sm">
              Open your project
            </Button>
          }
        >
          It may have been removed.
        </EmptyBlock>
      )}
    </Screen>
  );
}
