"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { useWrite } from "@/components/composed/journeys/messages/WriteDrawer";
import { Provenance } from "@/components/ui/Provenance";
import { Ic } from "@/components/ui/kit";
import { PlanCard } from "@/components/composed/journeys/projects/PlanCard";
import { useProjects } from "@/components/composed/journeys/projects/useProjects";
import { answerQuestion, ASK_STARTERS } from "@/lib/ask/answer";
import type { AskAnswer, AskMessage, AskThread } from "@/lib/ask/types";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";

const NO_THREADS: AskThread[] = [];
const THINK_MS = 650;

const uid = () => Math.random().toString(36).slice(2, 10);

function AnswerView({ answer, onClose }: { answer: AskAnswer; onClose: () => void }) {
  const { journey } = useGoals();
  const { add } = useProjects();
  const { open: openWrite } = useWrite();
  // Which plans were started here, by block index, so the card can say so without leaving the chat.
  const [started, setStarted] = useState<Record<number, { id: string; name: string }>>({});
  return (
    <div className="grid gap-3">
      {answer.blocks.map((block, i) =>
        block.kind === "plan" ? (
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
              runLabel="Run as a project"
              onRun={() => {
                const project = add(block.sentence, journey);
                setStarted((prev) => ({ ...prev, [i]: { id: project.id, name: project.name } }));
              }}
            />
          )
        ) : block.kind === "approval" ? (
          <div key={i} className="rounded-md border border-ink bg-surface p-4">
            <p className="flex items-center gap-2 text-sm font-sans-semibold text-ink">
              <Ic n="send" size="s" />
              Message to {block.approval.personName}
            </p>
            <p className="mt-2 text-sm text-ink-muted">{block.approval.preview}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => openWrite(block.approval.personId)}>
                Open the draft
              </Button>
              <span className="text-xs text-ink-muted">
                You approve every message. Nothing is sent from here.
              </span>
            </div>
          </div>
        ) : block.kind === "text" ? (
          <p key={i} className="text-sm text-ink">
            {block.text}
            {block.source ? (
              <span className="ml-2 align-middle">
                <Provenance kind={block.source} />
              </span>
            ) : null}
          </p>
        ) : (
          <ul key={i} className="divide-y divide-line rounded-md border border-line bg-surface">
            {block.items.map((item) => (
              <li key={item.href + item.title}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="block px-3.5 py-3 transition-colors duration-fast hover:bg-surface-raised"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-sans-semibold text-ink">{item.title}</span>
                    {item.source ? <Provenance kind={item.source} /> : null}
                  </span>
                  <span className="mt-1 block text-xs text-ink-muted">{item.sub}</span>
                </Link>
              </li>
            ))}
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
          className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-left text-sm text-ink transition-colors duration-fast hover:bg-surface-raised"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

export function AskPanel({
  open,
  onClose,
  seed,
}: {
  open: boolean;
  onClose: () => void;
  seed: { question: string; key: number } | null;
}) {
  const { active, journey } = useGoals();
  const [threads, setThreads] = useUserState<AskThread[]>("ask:threads", NO_THREADS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [thinking, setThinking] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const seen = useRef<number | null>(null);

  const thread = threads.find((t) => t.id === activeId) ?? null;
  const goal = active?.text ?? null;

  const ask = useCallback(
    (question: string, attached: string[] = []) => {
      const text = question.trim();
      if (!text || thinking) return;
      const id = activeId ?? uid();
      const user: AskMessage = {
        id: uid(),
        role: "user",
        text,
        files: attached.length ? attached : undefined,
      };
      setActiveId(id);
      setDraft("");
      setFiles([]);
      setThinking(true);
      setThreads((prev) => {
        const existing = prev.find((t) => t.id === id);
        const updated: AskThread = existing
          ? { ...existing, updatedAt: Date.now(), messages: [...existing.messages, user] }
          : { id, title: text.slice(0, 48), updatedAt: Date.now(), messages: [user] };
        return [updated, ...prev.filter((t) => t.id !== id)];
      });
      window.setTimeout(() => {
        const reply: AskMessage = {
          id: uid(),
          role: "assistant",
          answer: answerQuestion(text, { journey, goal }),
        };
        setThreads((prev) =>
          prev.map((t) => (t.id === id ? { ...t, messages: [...t.messages, reply] } : t)),
        );
        setThinking(false);
      }, THINK_MS);
    },
    [activeId, goal, journey, setThreads, thinking],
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

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [thread?.messages.length, thinking]);

  function newQuestion() {
    setActiveId(null);
    setDraft("");
    setFiles([]);
    setRailOpen(false);
  }

  const starters = ASK_STARTERS[journey];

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
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(t.id);
                      setRailOpen(false);
                    }}
                    className={`w-full truncate rounded-sm px-2 py-1.5 text-left text-sm transition-colors duration-fast hover:bg-surface-raised ${
                      t.id === activeId ? "bg-surface-raised text-ink" : "text-ink-muted"
                    }`}
                  >
                    {t.title}
                  </button>
                </li>
              ))
            )}
          </ul>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
            <button
              type="button"
              aria-label="Show recent questions"
              className="rounded-sm p-1 text-ink-muted hover:text-ink md:hidden"
              onClick={() => setRailOpen((v) => !v)}
            >
              <Ic n="history" />
            </button>
            <h2 className="whitespace-nowrap font-sans-semibold text-ink">Ask Inroad</h2>
            <span className="hidden truncate text-xs text-ink-muted sm:inline">
              Answers use what is in your workspace.
            </span>
            <button
              type="button"
              aria-label="Close"
              className="ml-auto rounded-sm p-1 text-ink-muted hover:text-ink"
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
                  {goal ? `Your goal: ${goal}` : "Add a goal on Home and answers get sharper."}
                </p>
                <div className="mt-6">
                  <Chips items={starters} onPick={(q) => ask(q)} />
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
                        <AnswerView answer={m.answer} onClose={onClose} />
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
              ask(draft, files);
            }}
          >
            <div className="mx-auto max-w-2xl">
              {files.length > 0 ? (
                <ul className="mb-2 flex flex-wrap gap-2">
                  {files.map((f) => (
                    <li
                      key={f}
                      className="inline-flex items-center gap-1.5 rounded-full bg-surface-raised px-2.5 py-1 text-xs text-ink"
                    >
                      {f}
                      <button
                        type="button"
                        aria-label={`Remove ${f}`}
                        onClick={() => setFiles(files.filter((x) => x !== f))}
                      >
                        <Ic n="x" size="xs" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex items-end gap-2 rounded-md border border-line-strong bg-surface p-2 focus-within:border-ink">
                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  className="sr-only"
                  tabIndex={-1}
                  onChange={(e) => {
                    const name = e.target.files?.[0]?.name;
                    if (name && !files.includes(name)) setFiles([...files, name]);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  aria-label="Attach a file"
                  className="rounded-sm p-1.5 text-ink-muted transition-colors duration-fast hover:bg-surface-raised hover:text-ink"
                  onClick={() => fileInput.current?.click()}
                >
                  <Ic n="link" />
                </button>
                <textarea
                  aria-label="Your question"
                  rows={1}
                  value={draft}
                  placeholder="Ask about your goal"
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      ask(draft, files);
                    }
                  }}
                  className="max-h-32 min-h-8 flex-1 resize-none bg-transparent px-1 py-1.5 text-sm text-ink outline-none placeholder:text-ink-faint"
                />
                <Button
                  type="submit"
                  size="xs"
                  disabled={!draft.trim() || thinking}
                  icon={<Ic n="send" size="s" />}
                >
                  Ask
                </Button>
              </div>
              <p className="mt-2 text-center text-2xs text-ink-faint">
                Test mode: answers are written from sample data. Nothing is sent or changed.
              </p>
            </div>
          </form>
        </section>
      </div>
    </Drawer>
  );
}
