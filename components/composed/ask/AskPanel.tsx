"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Provenance } from "@/components/ui/Provenance";
import { Ic } from "@/components/ui/kit";
import { AskChart } from "@/components/composed/ask/AskChart";
import { AskDiagram } from "@/components/composed/ask/AskDiagram";
import { AskFiles } from "@/components/composed/ask/AskFiles";
import { AskTable } from "@/components/composed/ask/AskTable";
import { PlanCard } from "@/components/composed/journeys/projects/PlanCard";
import { RichText } from "@/components/composed/ask/RichText";
import { TalkView } from "@/components/composed/ask/TalkView";
import { useProjects } from "@/components/composed/journeys/projects/useProjects";
import { useAskFiles } from "@/hooks/useAskFiles";
import {
  ApiError,
  deleteAskThread,
  listAskThreads,
  openAskThread,
  resumeAsk,
  sendAskMessage,
  streamPlanEvents,
} from "@/lib/api-client/client";
import {
  applyPlanEvent,
  emptyPlanProgress,
  historyMessages,
  mergeThreads,
  type PlanProgress,
} from "@/lib/ask/history";
import {
  applyAskEvent,
  askErrorMessage,
  askGoalId,
  emptyLiveAnswer,
  toAnswer,
  type AskEvent,
  type LiveAnswer,
} from "@/lib/ask/live";
import { pageActions, type PageActions } from "@/lib/ask/page-actions";
import { useSpeechSupported } from "@/hooks/useSpeechInput";
import { useHeldSends } from "@/lib/data/held-sends";
import { useFromAccount } from "@/lib/data/sending";
import { invalidate } from "@/lib/data/use-live";
import { dropSend, holdSend } from "@/lib/outreach/held-sends";
import { openRecord } from "@/lib/ask/open-record";
import { ASK_STARTERS } from "@/lib/ask/starters";
import { safeHref } from "@/lib/safe-href";
import type { AskAnswer, AskConfirm, AskMessage, AskThread, AskToolStep } from "@/lib/ask/types";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";

const NO_THREADS: AskThread[] = [];

// The API takes 8 to 64 letters, digits, - and _ as a thread id.
const uid = () => crypto.randomUUID();

/** A small status mark: a spinner while working, a check when done, a cross on failure. */
function StepMark({ state }: { state: "pending" | "running" | "done" | "failed" }) {
  if (state === "running") {
    return (
      <span
        aria-label="Working"
        className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-signal-amber border-t-transparent"
      />
    );
  }
  if (state === "pending") {
    return <span aria-label="Waiting" className="h-2 w-2 shrink-0 rounded-full bg-ink/20" />;
  }
  return (
    <span className={state === "done" ? "text-ink" : "text-rose-700"}>
      <Ic n={state === "done" ? "check" : "x"} size="s" />
    </span>
  );
}

function ToolTimeline({ steps }: { steps: AskToolStep[] }) {
  return (
    <ol className="grid gap-1.5 text-xs text-ink-muted" aria-label="What Inroad did">
      {steps.map((step, i) => (
        <li key={i} className="animate-fade-in">
          <div className="flex items-center gap-2">
            <StepMark
              state={
                step.state === "running" ? "running" : step.state === "failed" ? "failed" : "done"
              }
            />
            <span className="text-ink">{step.label}</span>
            <span>{step.state === "running" ? "working…" : step.detail}</span>
          </div>
          {step.steps?.length ? (
            <ul className="ml-5 mt-1 grid gap-0.5 border-l border-line pl-3">
              {step.steps.map((line, j) => (
                <li key={j} className="animate-fade-in">
                  {line}
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** A plan started from this answer, followed live: who planned it, every agent's
 * mission with what it was asked and which results it works from, then the outcome. */
function PlanProgressView({ planId }: { planId: string }) {
  const [progress, setProgress] = useState<PlanProgress>(emptyPlanProgress);
  useEffect(() => {
    let stopped = false;
    void (async () => {
      const token = await ensureValidAccessToken();
      if (!token || stopped) return;
      await streamPlanEvents(planId, token, (event) => {
        if (!stopped) setProgress((p) => applyPlanEvent(p, event));
      }).catch(() => undefined);
    })();
    return () => {
      stopped = true;
    };
  }, [planId]);
  const labels = new Map(progress.missions.map((m) => [m.id, m.label]));
  const planner = progress.plannedBy
    ? progress.plannedBy === "playbook"
      ? "the default plan"
      : progress.plannedBy.split(":").pop()
    : null;
  return (
    <div className="animate-fade-in rounded-md border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        {progress.finished ? null : <StepMark state="running" />}
        <p className="text-sm font-sans-semibold text-ink">
          {progress.finished ? "Inroad's agents finished" : "Inroad's agents are working"}
        </p>
      </div>
      {planner ? (
        <p className="mt-1 text-xs text-ink-muted">
          Planned by {planner}
          {progress.rationale ? `: ${progress.rationale}` : ""}
        </p>
      ) : (
        <p className="mt-1 text-xs text-ink-muted">Planning the work…</p>
      )}
      <ol className="mt-3 grid gap-3" aria-label="Plan progress">
        {progress.missions.map((m) => (
          <li key={m.id} className="flex animate-fade-in gap-3">
            <span className="mt-0.5">
              <StepMark state={m.state} />
            </span>
            <div className="min-w-0 flex-1 text-xs">
              <p className={m.state === "pending" ? "text-ink-muted" : "text-ink"}>
                <span className="font-sans-semibold">{m.label}</span>
                {m.state === "running" ? <span className="text-ink-muted"> · working…</span> : null}
                {m.summary ? <span className="text-ink-muted"> · {m.summary}</span> : null}
              </p>
              {m.brief ? <p className="mt-0.5 text-ink-muted">Asked for {m.brief}</p> : null}
              {m.after.length ? (
                <p className="mt-0.5 text-ink-muted">
                  Works from: {m.after.map((id) => labels.get(id) ?? id).join(", ")}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {progress.summary ? (
        <p role="status" className="mt-3 border-t border-line pt-3 text-sm text-ink">
          {progress.summary}
        </p>
      ) : null}
    </div>
  );
}

function ConfirmCard({
  confirm,
  onDecide,
  busy,
}: {
  confirm: AskConfirm;
  onDecide?: (confirm: AskConfirm, decision: "approve" | "reject") => void;
  busy?: boolean;
}) {
  const from = useFromAccount();
  const key = `ask:${confirm.approvalId}`;
  const held = useHeldSends().find((s) => s.key === key);
  const sends = confirm.action === "send_message";

  function approve() {
    if (!sends) return onDecide?.(confirm, "approve");
    holdSend({
      key,
      waiting: "Approving the send",
      done: "Approved. Ask is sending it.",
      run: async () => onDecide?.(confirm, "approve"),
    });
  }

  return (
    <div className="rounded-md border border-accent-line bg-surface p-4">
      <p className="text-sm font-sans-semibold text-ink">{confirm.title}</p>
      {confirm.detail ? <p className="mt-1 text-sm text-ink-muted">{confirm.detail}</p> : null}
      {confirm.decided ? (
        <p className="mt-3 text-xs text-ink-muted">
          {confirm.decided === "approve"
            ? confirm.action === "send_message"
              ? "You approved sending it."
              : "Approved."
            : confirm.decided === "expired"
              ? "This expired before it was answered. Ask again to redo it."
              : "Left as it was."}
        </p>
      ) : held?.status === "holding" ? (
        <p className="mt-3 text-sm text-ink">
          Waiting a few seconds before it goes.{" "}
          <button
            type="button"
            className="font-sans-semibold underline underline-offset-4"
            onClick={() => dropSend(key)}
          >
            Undo
          </button>
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {sends ? <p className="w-full text-sm text-ink">It goes {from}.</p> : null}
          <Button size="sm" disabled={busy} onClick={approve}>
            {sends ? "Send it" : "Approve"}
          </Button>
          <Button
            size="sm"
            variant="quiet"
            disabled={busy}
            onClick={() => onDecide?.(confirm, "reject")}
          >
            Not now
          </Button>
        </div>
      )}
    </div>
  );
}

function AnswerView({
  answer,
  onClose,
  onDecide,
  busy,
}: {
  answer: AskAnswer;
  onClose: () => void;
  onDecide?: (confirm: AskConfirm, decision: "approve" | "reject") => void;
  /** A turn is streaming: one turn at a time per thread, so cards wait. */
  busy?: boolean;
}) {
  const { journey } = useGoals();
  const { add } = useProjects();
  const router = useRouter();
  // Which plans were started here, by block index, so the card can say so without leaving the chat.
  const [started, setStarted] = useState<Record<number, { id: string; name: string }>>({});
  return (
    <div className="grid gap-3">
      {answer.tools?.length ? <ToolTimeline steps={answer.tools} /> : null}
      {answer.planId ? <PlanProgressView planId={answer.planId} /> : null}
      {answer.error ? (
        <p className="text-sm text-ink-muted">{askErrorMessage(answer.error)}</p>
      ) : null}
      {answer.blocks.map((block, i) =>
        block.kind === "confirm" ? (
          <ConfirmCard key={i} confirm={block.confirm} onDecide={onDecide} busy={busy} />
        ) : block.kind === "plan" ? (
          started[i] ? (
            <div
              key={i}
              role="status"
              className="rounded-md border border-line-strong bg-surface p-4"
            >
              <p className="text-sm font-sans-semibold text-ink">Started: {started[i].name}</p>
              <p className="mt-1 text-xs text-ink-muted">
                It runs in the background and waits for your approval before anything is sent.
              </p>
              <Link
                href={`/projects/${started[i].id}`}
                onClick={onClose}
                className="mt-2 inline-block text-sm text-ink underline underline-offset-4"
              >
                Open the project
              </Link>
            </div>
          ) : (
            <PlanCard
              key={i}
              journey={journey}
              sentence={block.sentence}
              runLabel="Run as a project"
              onRun={() => {
                const project = add(block.sentence, journey);
                setStarted((prev) => ({ ...prev, [i]: { id: project.id, name: project.name } }));
              }}
            />
          )
        ) : block.kind === "approval" ? (
          <div key={i} className="rounded-md border border-accent-line bg-surface p-4">
            <p className="flex items-center gap-2 text-sm font-sans-semibold text-ink">
              <Ic n="send" size="s" />
              Message to {block.approval.personName}
            </p>
            <p className="mt-2 text-sm text-ink-muted">{block.approval.preview}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                onClick={() => {
                  onClose();
                  router.push(`/messages/new?person=${block.approval.personId}`);
                }}
              >
                Open the draft
              </Button>
            </div>
          </div>
        ) : block.kind === "draft" ? (
          <div key={i} className="animate-fade-in rounded-md border border-line bg-surface p-4">
            <p className="flex items-center gap-2 text-xs text-ink-muted">
              <Ic n="mail" size="s" />
              Draft to {block.personName}
              {block.company ? ` at ${block.company}` : ""}
            </p>
            <p className="mt-2 text-sm font-sans-semibold text-ink">{block.subject}</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{block.body}</p>
            <p className="mt-3 text-xs text-ink-muted">
              Nothing is sent until you press Send it below.
            </p>
          </div>
        ) : block.kind === "project" ? (
          <Link
            key={i}
            href={`/projects/${block.projectId}`}
            onClick={onClose}
            className="flex items-center gap-3 rounded-md border border-accent-line bg-surface p-4 transition-colors duration-fast hover:bg-surface-raised"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-signal-amber-subtle text-amber-ink">
              <Ic n="clock" size="s" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-sans-semibold text-ink">{block.name}</span>
              <span className="block text-xs text-ink-muted">
                Project running: find, research, people, drafts. Follow it step by step.
              </span>
            </span>
            <span className="text-xs text-ink underline underline-offset-4">Open</span>
          </Link>
        ) : block.kind === "text" ? (
          <div key={i}>
            <RichText text={block.text} />
            {block.source ? (
              <span className="mt-1 inline-block">
                <Provenance kind={block.source} />
              </span>
            ) : null}
          </div>
        ) : block.kind === "table" ? (
          <AskTable key={i} table={block} />
        ) : block.kind === "chart" ? (
          <AskChart key={i} chart={block} />
        ) : block.kind === "diagram" ? (
          <AskDiagram key={i} diagram={block} />
        ) : (
          <ul key={i} className="divide-y divide-line rounded-md border border-line bg-surface">
            {block.items.map((item) => {
              const href = safeHref(item.href);
              const body = (
                <>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-sans-semibold text-ink">{item.title}</span>
                    {item.source ? <Provenance kind={item.source} /> : null}
                  </span>
                  <span className="mt-1 block text-xs text-ink-muted">{item.sub}</span>
                </>
              );
              return (
                <li key={item.href + item.title}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block px-3.5 py-3 transition-colors duration-fast hover:bg-surface-raised"
                    >
                      {body}
                    </a>
                  ) : (
                    <div className="px-3.5 py-3">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        ),
      )}
    </div>
  );
}

function Chips({ items, onPick }: { items: string[]; onPick: (q: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onPick(q)}
          className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-left text-sm max-sm:min-h-11 text-ink transition-colors duration-fast hover:bg-surface-raised"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

/** The founder's quick questions and actions for the page behind the panel. */
function HereActions({ here, onPick }: { here: PageActions; onPick: (q: string) => void }) {
  return (
    <div className="grid gap-4">
      <p className="rounded-md border border-accent-line bg-accent-subtle px-3 py-2 text-sm text-ink">
        You are on {here.page}. These are quick questions for it.
      </p>
      <Chips items={here.questions} onPick={onPick} />
      <div>
        <p className="mb-2 text-sm font-sans-semibold text-ink">It can also do things</p>
        <div className="flex flex-wrap gap-2">
          {here.things.map((thing) => (
            <Button
              key={thing.label}
              size="sm"
              variant="quiet"
              className="max-sm:h-11"
              onClick={() => onPick(thing.request)}
            >
              {thing.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AskPanel({
  open,
  onClose,
  seed,
  talk,
  onTalk,
}: {
  open: boolean;
  onClose: () => void;
  seed: { question: string; key: number } | null;
  /** The voice view is up. */
  talk: boolean;
  onTalk: (talk: boolean) => void;
}) {
  const { active, journey } = useGoals();
  const [threads, setThreads] = useUserState<AskThread[]>("ask:threads", NO_THREADS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const attached = useAskFiles();
  const [thinking, setThinking] = useState(false);
  // A held approval starts its own turn when it goes, so no other may start before it.
  const holding = useHeldSends().some((s) => s.key.startsWith("ask:") && s.status === "holding");
  const [railOpen, setRailOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const seen = useRef<number | null>(null);

  const thread = threads.find((t) => t.id === activeId) ?? null;
  const goal = active?.text ?? null;

  const { files, clear: clearFiles, restore, busy: reading } = attached;
  const waiting = thinking || holding || reading;

  const ask = useCallback(
    (question: string) => {
      const text = question.trim();
      if (!text || waiting) return;
      const ready = files.filter((f) => f.state === "ready");
      const id = activeId ?? uid();
      const user: AskMessage = {
        id: uid(),
        role: "user",
        text,
        files: ready.length ? ready.map((f) => f.name) : undefined,
      };
      setActiveId(id);
      setDraft("");
      clearFiles();
      setThinking(true);
      setThreads((prev) => {
        const existing = prev.find((t) => t.id === id);
        const updated: AskThread = existing
          ? { ...existing, updatedAt: Date.now(), messages: [...existing.messages, user] }
          : { id, title: text.slice(0, 48), updatedAt: Date.now(), messages: [user] };
        return [updated, ...prev.filter((t) => t.id !== id)];
      });
      void streamReply(id, (token, onEvent) =>
        sendAskMessage(
          id,
          text,
          askGoalId(active?.id),
          openRecord(window.location.pathname),
          ready.flatMap((f) => f.id ?? []),
          token,
          onEvent,
        ),
      ).then((refused) => {
        if (!refused) return;
        // The message never went, so it is ready to send again. A file we no longer have is not.
        setDraft((now) => now || text);
        if (refused !== "ask_file_not_found") restore(ready);
      });
    },
    // streamReply is stable for the panel's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeId, active, setThreads, waiting, files, clearFiles, restore],
  );

  /** Streams one live turn into a new assistant message, event by event. Gives the error when
   * the turn never started. */
  const streamReply = useCallback(
    async (
      threadId: string,
      start: (token: string, onEvent: (event: AskEvent) => void) => Promise<void>,
    ) => {
      const replyId = uid();
      let live: LiveAnswer = emptyLiveAnswer();
      const put = (answer: AskAnswer) =>
        setThreads((prev) =>
          prev.map((t) => {
            if (t.id !== threadId) return t;
            const has = t.messages.some((m) => m.id === replyId);
            const message: AskMessage = { id: replyId, role: "assistant", answer };
            return {
              ...t,
              messages: has
                ? t.messages.map((m) => (m.id === replyId ? message : m))
                : [...t.messages, message],
            };
          }),
        );
      put(toAnswer(live));
      try {
        const token = await ensureValidAccessToken();
        if (!token) throw new ApiError("Your session expired. Sign in again.", 401);
        await start(token, (event) => {
          live = applyAskEvent(live, event);
          put(toAnswer(live));
        });
      } catch (err) {
        live = { ...live, done: true, error: (err instanceof ApiError && err.code) || "error" };
      } finally {
        put(toAnswer({ ...live, done: true }));
        setThinking(false);
      }
      return live.turnId ? null : live.error;
    },
    [setThreads],
  );

  const decide = useCallback(
    (threadId: string, confirm: AskConfirm, decision: "approve" | "reject") => {
      // Mark the card answered at once so it cannot be approved twice.
      setThreads((prev) =>
        prev.map((t) =>
          t.id !== threadId
            ? t
            : {
                ...t,
                messages: t.messages.map((m) =>
                  m.answer
                    ? {
                        ...m,
                        answer: {
                          ...m.answer,
                          blocks: m.answer.blocks.map((b) =>
                            b.kind === "confirm" && b.confirm.approvalId === confirm.approvalId
                              ? { ...b, confirm: { ...b.confirm, decided: decision } }
                              : b,
                          ),
                        },
                      }
                    : m,
                ),
              },
        ),
      );
      setThinking(true);
      void streamReply(threadId, (token, onEvent) =>
        resumeAsk(threadId, confirm.approvalId, decision, token, onEvent),
      ).then(() => {
        // The change was made on the server: the page behind the panel shows it at once.
        if (decision === "approve") invalidate("");
      });
    },
    [setThreads, streamReply],
  );

  // A question handed over from elsewhere in the app starts a fresh conversation.
  useEffect(() => {
    if (!open || !seed || seen.current === seed.key) return;
    seen.current = seed.key;
    setActiveId(null);
    window.setTimeout(() => ask(seed.question), 0);
    // Only the seed should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, seed]);

  // Threads started on another device come from the server; their messages load when opened.
  useEffect(() => {
    if (!open) return;
    void (async () => {
      const token = await ensureValidAccessToken();
      if (!token) return;
      const server = await listAskThreads(token).catch(() => []);
      setThreads((prev) => mergeThreads(prev, server));
    })();
  }, [open, setThreads]);

  useEffect(() => {
    if (!thread || thread.messages.length) return;
    const id = thread.id;
    void (async () => {
      const token = await ensureValidAccessToken();
      if (!token) return;
      const items = await openAskThread(id, token).catch(() => []);
      if (!items.length) return;
      setThreads((prev) =>
        prev.map((t) =>
          t.id === id && !t.messages.length ? { ...t, messages: historyMessages(items) } : t,
        ),
      );
    })();
  }, [thread, setThreads]);

  const removeThread = useCallback(
    async (id: string) => {
      const token = await ensureValidAccessToken();
      if (!token) return;
      try {
        await deleteAskThread(id, token);
      } catch (err) {
        // Never sent to the server, or already gone there: only the local copy remains.
        if (!(err instanceof ApiError && err.status === 404)) return;
      }
      setThreads((prev) => prev.filter((t) => t.id !== id));
      if (activeId === id) setActiveId(null);
    },
    [activeId, setThreads],
  );

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [thread?.messages.length, thinking]);

  function newQuestion() {
    setActiveId(null);
    setDraft("");
    clearFiles();
    setRailOpen(false);
  }

  const starters = ASK_STARTERS[journey];
  const pathname = usePathname();
  const here = journey === "founder" ? pageActions(pathname ?? "") : null;
  const speech = useSpeechSupported();
  // Only an answer given while the voice view is up belongs to it.
  const last = thread?.messages[thread.messages.length - 1];
  const heard = last?.role === "assistant" ? (last.answer ?? null) : null;

  return (
    <Drawer open={open} onClose={onClose} label="Ask Inroad" side="right" wide>
      <div className="flex h-full min-h-0">
        <aside
          className={`${railOpen ? "flex" : "hidden"} w-56 shrink-0 flex-col border-r border-line bg-paper p-3 md:flex`}
        >
          <Button variant="quiet" size="sm" icon={<Ic n="plus" size="s" />} onClick={newQuestion}>
            New question
          </Button>
          <p className="mb-1 mt-5 px-1 text-2xs font-sans-semibold uppercase tracking-wide text-ink-faint">
            Recent
          </p>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {threads.length === 0 ? (
              <li className="px-1 text-xs text-ink-muted">Your questions will show here.</li>
            ) : (
              threads.map((t) => (
                <li key={t.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(t.id);
                      setRailOpen(false);
                    }}
                    className={`min-w-0 flex-1 truncate rounded-sm px-2 py-1.5 text-left text-sm transition-colors duration-fast hover:bg-surface-raised ${
                      t.id === activeId ? "bg-surface-raised text-ink" : "text-ink-muted"
                    }`}
                  >
                    {t.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${t.title}`}
                    className="rounded-sm p-1 text-ink-muted opacity-0 hover:text-ink focus:opacity-100 group-hover:opacity-100"
                    onClick={() => void removeThread(t.id)}
                  >
                    <Ic n="x" size="s" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </aside>

        <section className="relative flex min-w-0 flex-1 flex-col">
          {talk && speech ? (
            <TalkView
              answer={heard}
              busy={thinking || holding}
              onAsk={(question) => ask(question)}
              onClose={() => onTalk(false)}
            />
          ) : null}
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
            <button
              type="button"
              aria-label="Show recent questions"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-sm text-ink-muted hover:text-ink md:hidden"
              onClick={() => setRailOpen((v) => !v)}
            >
              <Ic n="history" />
            </button>
            <h2 className="whitespace-nowrap font-sans-semibold text-ink">Ask Inroad</h2>
            <span className="hidden truncate text-xs text-ink-muted sm:inline">
              Answers use what is in your workspace.
            </span>
            {speech ? (
              <Button
                size="sm"
                variant="quiet"
                className="ml-auto max-sm:h-11"
                icon={<Ic n="mic" size="s" />}
                onClick={() => onTalk(true)}
              >
                Talk instead
              </Button>
            ) : null}
            <button
              type="button"
              aria-label="Close"
              className={`${speech ? "" : "ml-auto "}grid shrink-0 place-items-center rounded-sm p-1 text-ink-muted hover:text-ink max-sm:h-11 max-sm:w-11`}
              onClick={onClose}
            >
              <Ic n="x" />
            </button>
          </header>

          <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {!thread ? (
              <div className="mx-auto flex h-full max-w-xl flex-col justify-center pb-10">
                <h3 className="font-display text-title text-ink">How can I help today?</h3>
                <p className="mt-2 text-sm text-ink-muted">
                  {goal
                    ? `Your pipeline: ${goal}`
                    : "Add a pipeline on Home and answers get sharper."}
                </p>
                <div className="mt-6">
                  {here ? (
                    <HereActions here={here} onPick={(q) => ask(q)} />
                  ) : (
                    <Chips items={starters} onPick={(q) => ask(q)} />
                  )}
                </div>
              </div>
            ) : (
              <ol className="mx-auto grid max-w-2xl gap-5">
                {thread.messages.map((m) => (
                  <li key={m.id} className="animate-pop-in">
                    {m.role === "user" ? (
                      <div className="ml-auto w-fit max-w-[85%] rounded-md bg-surface-raised px-3.5 py-2.5 text-sm text-ink">
                        {m.text}
                        {m.files?.length ? (
                          <p className="mt-1 text-xs text-ink-muted">
                            Attached: {m.files.join(", ")}
                          </p>
                        ) : null}
                      </div>
                    ) : m.answer ? (
                      <div className="grid gap-3">
                        <AnswerView
                          answer={m.answer}
                          onClose={onClose}
                          onDecide={(confirm, decision) => decide(thread.id, confirm, decision)}
                          busy={thinking || holding}
                        />
                        <Chips items={m.answer.followUps} onPick={(q) => ask(q)} />
                      </div>
                    ) : null}
                  </li>
                ))}
                {thinking ? (
                  <li role="status" className="text-sm text-ink-muted">
                    Reading your workspace
                    <span className="ml-1 inline-flex gap-0.5" aria-hidden>
                      <span className="h-1 w-1 animate-pulse rounded-full bg-ink-faint" />
                      <span className="h-1 w-1 animate-pulse rounded-full bg-ink-faint [animation-delay:150ms]" />
                      <span className="h-1 w-1 animate-pulse rounded-full bg-ink-faint [animation-delay:300ms]" />
                    </span>
                  </li>
                ) : null}
              </ol>
            )}
          </div>

          <form
            className="shrink-0 border-t border-line bg-paper px-5 py-3"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <div className="mx-auto max-w-2xl">
              <AskFiles files={files} tooMany={attached.tooMany} onRemove={attached.remove} />
              <div className="flex items-end gap-2 rounded-xl border border-line-strong bg-surface p-2 shadow-sm focus-within:border-accent">
                <input
                  ref={fileInput}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt,.md,.csv,.xlsx,.png,.jpg,.jpeg"
                  className="sr-only"
                  tabIndex={-1}
                  onChange={(e) => {
                    attached.add(Array.from(e.target.files ?? []));
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  aria-label="Attach a file"
                  className="grid shrink-0 place-items-center rounded-sm p-1.5 text-ink-muted transition-colors duration-fast hover:bg-surface-raised hover:text-ink max-sm:h-11 max-sm:w-9"
                  onClick={() => fileInput.current?.click()}
                >
                  <Ic n="link" />
                </button>
                <textarea
                  aria-label="Your question"
                  rows={1}
                  value={draft}
                  placeholder="Ask about your pipeline"
                  onChange={(e) => setDraft(e.target.value)}
                  onPaste={(e) => {
                    // Text copied from Word or Excel also carries a picture of itself.
                    if (!e.clipboardData.files.length || e.clipboardData.getData("text/plain"))
                      return;
                    e.preventDefault();
                    attached.add(Array.from(e.clipboardData.files));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      ask(draft);
                    }
                  }}
                  className="max-h-32 min-h-8 min-w-0 flex-1 resize-none bg-transparent px-1 py-1.5 text-sm max-sm:min-h-11 max-sm:py-2.5 max-sm:text-base text-ink outline-none placeholder:text-ink-faint"
                />
                {speech ? (
                  <Button
                    size="xs"
                    variant="quiet"
                    className="max-sm:hidden"
                    icon={<Ic n="mic" size="s" />}
                    onClick={() => onTalk(true)}
                  >
                    Talk
                  </Button>
                ) : null}
                <Button
                  type="submit"
                  size="xs"
                  disabled={!draft.trim() || waiting}
                  icon={<Ic n="send" size="s" />}
                >
                  Ask
                </Button>
              </div>
              <p className="mt-2 text-center text-2xs text-ink-faint">
                Answers come from Inroad&apos;s company data and job index. Changes wait for your
                approval, and nothing is ever sent for you. What we read from a file is kept with
                the chat and deleted with it.
              </p>
            </div>
          </form>
        </section>
      </div>
    </Drawer>
  );
}
