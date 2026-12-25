import { isNewAccount } from "./account";
import { allPages } from "./actions-list";
import type { RunAction } from "./actions-run";
import { plainText } from "./chat-rich";
import type { Chat } from "./chat-types";
import { DATA, INFO } from "./data";
import type { Brief } from "./own-brief";
import { allChanges } from "./own-changes";
import type { Changes } from "./own-changes";
import type { Resume } from "./own-resume";
import { around, rank } from "./search-rank";
import type { PipelineKey } from "./types";
import { shownTime } from "./shown-time";
import type { Work } from "./work";

export interface SearchRow {
  id: string;
  title: string;
  /** All the text that is searched, best part first. */
  body: string[];
  icon: string;
  /** The name of the company or person whose mark is drawn in place of the icon. */
  mark?: string;
  action: RunAction;
}
export interface FoundRow extends Omit<SearchRow, "body"> {
  why: string;
}
export interface FoundGroup {
  title: string;
  rows: FoundRow[];
  /** How many fit in all. The group shows only the best. */
  total: number;
}
export interface SearchData {
  work: Work;
  chats: Chat[];
  changes: Changes;
  resume: Resume;
  brief: Brief;
  /** The city whose time the person sees. */
  city: string;
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const page = (
  key: "reports" | "knows" | "tasks" | "reply" | "done" | "resume" | "changes" | "brief",
) => ({ kind: "page", page: key }) as const;

function ownRows(pipeline: PipelineKey, data: SearchData): { title: string; rows: SearchRow[] }[] {
  if (pipeline === "job")
    return [
      {
        title: "Your resume",
        rows: data.resume.lines.map((line) => ({
          id: `resume-${line.id}`,
          title: line.title,
          body: [line.text, line.sub],
          icon: "file",
          action: page("resume"),
        })),
      },
    ];
  if (pipeline !== "map") return [];
  const fresh = isNewAccount(data.work);
  return [
    {
      title: "What changed",
      rows: (fresh ? [] : allChanges(data.changes)).map((change) => ({
        id: change.id,
        title: `${change.company}: ${change.what.toLowerCase()}`,
        body: [`${change.before}, now ${change.now}`, change.where, change.when],
        icon: "clock",
        action: page("changes"),
      })),
    },
    {
      title: "Your brief",
      rows: [
        ...(fresh ? [] : [data.brief]).map((brief) => ({
          id: "brief",
          title: brief.title,
          body: [brief.text, brief.quote, brief.risk, brief.next],
          icon: "file",
          action: page("brief"),
        })),
        ...data.brief.notes.map((note) => ({
          id: `note-${note.id}`,
          title: note.text,
          body: [note.source],
          icon: "file",
          action: page("brief"),
        })),
      ],
    },
  ];
}

function everything(
  pipeline: PipelineKey,
  data: SearchData,
): { title: string; rows: SearchRow[] }[] {
  const { work, chats } = data;
  const info = INFO[pipeline];
  const { thread, report, done, knows, pageNames } = DATA[pipeline];
  const letter = capital(info.draftWord);
  const fresh = isNewAccount(work);
  return [
    {
      title: pageNames.list,
      rows: work.items.map((item) => ({
        id: item.id,
        title: item.name,
        body: [
          item.why,
          item.role ?? "",
          item.sub,
          item.person ?? "",
          item.skills ?? "",
          item.change ?? "",
          item.way ?? "",
          item.stage ?? "",
        ],
        icon: "build",
        mark: item.name,
        action: { kind: "item", name: item.name },
      })),
    },
    ...ownRows(pipeline, data),
    {
      title: "Messages",
      rows: [
        ...work.messages
          .filter((message) => message.status !== "skipped")
          .map(({ id, draft, about }) => ({
            id: `message-${id}`,
            title: `${letter} to ${draft.to}`,
            body: [
              draft.body.map((line) => line.text).join(" "),
              draft.subject,
              about,
              draft.email,
              draft.role,
            ],
            icon: "mail",
            action: { kind: "message" as const, id },
          })),
        ...(fresh ? [] : thread.messages).map((message, index) => ({
          id: `thread-${index}`,
          title:
            message.from === thread.who
              ? `${thread.who} wrote to you`
              : `You wrote to ${thread.who}`,
          body: [message.text, thread.about, shownTime(message.time, data.city)],
          icon: "mail",
          action: page("reply"),
        })),
      ],
    },
    {
      title: "Notes and reports",
      rows: [
        ...(fresh ? [] : [report]).map((entry) => ({
          id: "report",
          title: entry.title,
          body: ["Reports, last week", ...entry.reasons.bars.map((bar) => bar.name)],
          icon: "bars",
          action: page("reports"),
        })),
        ...(fresh ? [] : done.steps).map((step, index) => ({
          id: `call-${index}`,
          title: step.title,
          body: [step.detail, done.who, step.when],
          icon: "cal",
          action: page("done"),
        })),
        ...work.tasks
          .filter((task) => !task.done)
          .map((task) => ({
            id: `task-${task.id}`,
            title: task.title,
            body: [`Task, ${task.due.toLowerCase()}`, task.about],
            icon: "task",
            action: page("tasks"),
          })),
        ...knows.flatMap((group) =>
          group.facts.map((fact, index) => ({
            id: `knows-${group.title}-${index}`,
            title: fact.text,
            body: [fact.from, "What InRoad knows"],
            icon: "brain",
            action: page("knows"),
          })),
        ),
        ...work.history.map((entry) => ({
          id: `history-${entry.id}`,
          title: entry.title,
          body: [entry.detail, entry.time],
          icon: "clock",
          action: { kind: "page" as const, page: "history" as const },
        })),
      ],
    },
    {
      title: "Chats",
      rows: chats.map((chat) => ({
        id: `chat-${chat.id}`,
        title: chat.title,
        body: chat.exchanges.flatMap((entry) => [entry.question, plainText(entry.answer.text)]),
        icon: "chat",
        action: { kind: "chat", id: chat.id },
      })),
    },
    {
      title: "Pages",
      rows: allPages(pipeline).map((entry) => ({
        id: `page-${entry.name}`,
        title: entry.name,
        body: [entry.also ?? ""],
        icon: entry.icon,
        action: entry.action,
      })),
    },
  ];
}

const SHOWN = 3;
/** A page whose name starts with the typed word is what most people want. */
const isPage = ({ title, best }: { title: string; best: number }) =>
  title === "Pages" && best >= 100;

/** Searches everything in one pipeline. A page name that starts with the word comes first. */
export function searchEverything(
  pipeline: PipelineKey,
  data: SearchData,
  typed: string,
): FoundGroup[] {
  if (!typed.trim()) return [];
  return everything(pipeline, data)
    .map((group) => {
      const found = group.rows
        .map((row) => ({ row, points: rank(typed, row.title, row.body.join(" \n ")) }))
        .filter(({ points }) => points > 0)
        .sort((a, b) => b.points - a.points);
      return {
        title: group.title,
        total: found.length,
        best: found[0]?.points ?? 0,
        rows: found.slice(0, SHOWN).map(({ row: { body, ...row } }) => {
          const part = body.find((text) => rank(typed, "", text) > 0);
          const first = body.find((text) => text) ?? "";
          return { ...row, why: around(part ?? first, typed) };
        }),
      };
    })
    .filter((group) => group.total)
    .sort((a, b) => Number(isPage(b)) - Number(isPage(a)))
    .map(({ title, total, rows }) => ({ title, total, rows }));
}
