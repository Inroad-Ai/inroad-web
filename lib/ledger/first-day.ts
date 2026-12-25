import { dataFor, isNewAccount } from "./account";
import { chatStore } from "./chat";
import { DATA, INFO } from "./data";
import { firstTasks } from "./first-tasks";
import { historyMarks } from "./history-undo";
import { listViews } from "./list-view";
import { liveRuns } from "./live-run";
import { briefStore } from "./own-brief";
import { allChanges, changesStore } from "./own-changes";
import { recentSearches } from "./search-recent";
import { finishRun, openRow } from "./setup-finish";
import { rowDraft, rowFacts } from "./setup-letters";
import { NEW_LETTER, resultRows, runs } from "./setup-run";
import type { Run } from "./setup-run";
import { messageId, messageOf } from "./setup-send";
import { taskPlans } from "./task-plans";
import type { BoardCard, HistoryEntry, PipelineKey } from "./types";
import { hideToast, showToast, uiStore } from "./ui-store";
import { historyEntry, workStore } from "./work";
import type { Message, Work } from "./work";
import { cardIn } from "./work-cards";
import { homeStores } from "./work-home";
import { prepStores } from "./work-prep";
import { answerStores } from "./work-reply";
import { writingStores } from "./work-write";

interface Written {
  row: number;
  message: Message;
}

/** The messages written in setup. One the busy example also has only counts when it was opened. */
function writtenHere(pipeline: PipelineKey, run: Run, rows: number[]): Written[] {
  const work = workStore(pipeline).get();
  const shipped = new Set((DATA[pipeline].board[0]?.cards ?? []).map((card) => card.id));
  const open = openRow(pipeline, run);
  return rows.flatMap((row) => {
    const reason = (run.letters[row] ?? NEW_LETTER).reason;
    const id = messageId(pipeline, row, rowDraft(pipeline, row, reason || "x", run.why));
    const message = messageOf(work, id);
    const opened = row === open || run.letters[row] !== undefined || !shipped.has(id);
    return message && message.status !== "skipped" && opened ? [{ row, message }] : [];
  });
}

function cardFor(pipeline: PipelineKey, { row, message }: Written): BoardCard {
  return {
    id: message.id,
    name: message.about,
    sub: pipeline === "map" ? message.draft.subject : rowFacts(pipeline, row).why,
    label: `Read the ${INFO[pipeline].draftWord}`,
    action: { kind: "page", page: "write" },
    when: "Today",
    tone: "",
  };
}

/** What the person did in setup, without what the busy example did before. */
function doneInSetup(pipeline: PipelineKey, written: Written[]): HistoryEntry[] {
  const shipped = new Set(DATA[pipeline].history.map((entry) => entry.id));
  const names = [
    ...INFO[pipeline].rows.map((_, row) => rowFacts(pipeline, row).about),
    ...written.map(({ message }) => message.draft.to),
  ];
  return workStore(pipeline)
    .get()
    .history.filter(
      ({ id, title, detail }) =>
        !shipped.has(id) &&
        id.startsWith("you-") &&
        names.some((name) => title.includes(name) || detail === name),
    );
}

function firstWork(pipeline: PipelineKey, rows: number[], written: Written[]): Work {
  const info = INFO[pipeline];
  const before = workStore(pipeline).get();
  const data = dataFor(pipeline, { setupRows: rows });
  const stages = new Map(
    written.map(({ row, message }) => [
      rowFacts(pipeline, row).about,
      message.status === "sent" ? "Sent" : pipeline === "job" ? "Ready" : "Written",
    ]),
  );
  const cards = (sent: boolean) =>
    written
      .filter(({ message }) => (message.status === "sent") === sent)
      .map((entry) => cardFor(pipeline, entry));
  const work: Work = {
    ...before,
    setupRows: rows,
    items: data.items.map((item) =>
      item.stage && stages.has(item.name) ? { ...item, stage: stages.get(item.name) } : item,
    ),
    board: data.board.map((column, index) => ({
      ...column,
      cards:
        index === 0
          ? cards(false)
          : index === 1
            ? cards(true).map((card) => cardIn(card, column.id, true))
            : [],
    })),
    messages: written.map(({ message }) => message),
    notifications: before.notifications.filter((entry) => entry.id === "setup-ready"),
    history: [
      ...doneInSetup(pipeline, written),
      ...written.map(({ message }) =>
        historyEntry(`Wrote the ${info.draftWord} to ${message.draft.to}`, message.about, "Writer"),
      ),
      ...(rows.length
        ? [
            historyEntry(
              `Found ${rows.length} ${rows.length === 1 ? info.unitOne : info.unit}`,
              "Each one with its reason",
              "Finder",
            ),
          ]
        : []),
      historyEntry("You started this pipeline", info.name),
    ],
    approved: [],
    replySent: "",
    heroLater: "",
  };
  return { ...work, tasks: firstTasks(pipeline, work) };
}

/** Everything around the list that belongs to the busy example goes back to nothing. */
function clearTheRest(pipeline: PipelineKey): void {
  chatStore(pipeline).set({ chats: [], open: "", next: 1 });
  answerStores.of(pipeline).reset();
  writingStores.of(pipeline).reset();
  prepStores.of(pipeline).reset();
  homeStores.of(pipeline).reset();
  taskPlans.of(pipeline).reset();
  historyMarks.of(pipeline).reset();
  listViews.of(pipeline).reset();
  recentSearches.of(pipeline).set([]);
  liveRuns.of(pipeline).set({ status: "done", startedAt: "", base: 0, since: 0, orders: [] });
  if (pipeline !== "map") return;
  const read = allChanges({ read: [], checked: false, people: "" }).map((change) => change.id);
  changesStore.set({ read, checked: false, people: "" });
  briefStore.reset();
  briefStore.set((brief) => ({ ...brief, quote: "" }));
}

/** An undo from setup would bring the busy example back, so it only takes back the sending. */
function keepUndo(pipeline: PipelineKey, rows: number[], written: Written[]): void {
  const { toast } = uiStore.get();
  if (!toast?.undo) return;
  const last = written.find(
    ({ message }) => message.status !== "waiting" && toast.text.includes(message.draft.to),
  );
  if (!last) return hideToast();
  const back = written.map((entry) =>
    entry === last
      ? { ...entry, message: { ...entry.message, status: "waiting" as const, sendAt: "" } }
      : entry,
  );
  const before = firstWork(pipeline, rows, back);
  const history = before.history.filter(
    ({ title }) => !/^You (sent|planned)/.test(title) || !title.includes(last.message.draft.to),
  );
  showToast(toast.text, () => workStore(pipeline).set({ ...before, history }));
}

/**
 * Turns the saved data of a pipeline into the person's own first day: what setup found, the
 * message written there, and nothing older. A pipeline that already runs is left as it is.
 */
export function startFirstDay(pipeline: PipelineKey): void {
  const store = workStore(pipeline);
  if (isNewAccount(store.get())) return;
  finishRun(pipeline, Date.now());
  const run = runs.of(pipeline).get();
  const rows = resultRows(pipeline, run);
  const written = writtenHere(pipeline, run, rows);
  const next = firstWork(pipeline, rows, written);
  clearTheRest(pipeline);
  store.set(next);
  keepUndo(pipeline, rows, written);
}
