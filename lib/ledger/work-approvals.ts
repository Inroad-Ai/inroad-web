import { isNewAccount } from "./account";
import { DATA, INFO } from "./data";
import { decisionId, decisionOpen, decisionPlace } from "./first-tasks";
import type { Approval, PipelineKey } from "./types";
import type { Message, Work } from "./work";
import { changeWork, log, waitingMessages } from "./work";
import {
  HAS_LINK,
  PORTFOLIO,
  goesAt,
  itemDecided,
  linkAsked,
  linkSettled,
  numberPicked,
  offerSaid,
  offerSettled,
} from "./work-settled";

/** What the button of an approval opens. The last three are decided in place. */
export type ApprovalTarget =
  | { kind: "message"; id: string }
  | { kind: "item"; name: string }
  | { kind: "reply" }
  | { kind: "offer" }
  | { kind: "portfolio" }
  | { kind: "reason" }
  | { kind: "sources" }
  | { kind: "watch" }
  | { kind: "page"; page: "resume" | "brief" };

export interface HomeApproval {
  id: string;
  title: string;
  why: string;
  label: string;
  target: ApprovalTarget;
}

const TARGETS: Record<PipelineKey, ApprovalTarget[]> = {
  find: [
    { kind: "message", id: "marlow-energy" },
    { kind: "item", name: "Oakfield Insurance" },
    { kind: "message", id: "reminder-larkspur-hotels" },
  ],
  job: [{ kind: "message", id: "juniper-pay" }, { kind: "offer" }, { kind: "portfolio" }],
  meet: [
    { kind: "message", id: "mei-tanaka" },
    { kind: "message", id: "notes-hana-yousaf" },
    { kind: "reason" },
  ],
  map: [{ kind: "reply" }, { kind: "message", id: "omar-haddad" }, { kind: "sources" }],
};

const FIRST_TARGETS: Record<PipelineKey, ApprovalTarget[]> = {
  find: [
    { kind: "message", id: "first-larkspur-hotels" },
    { kind: "message", id: "first-harbor-health" },
    { kind: "item", name: "Oakfield Insurance" },
  ],
  job: [
    { kind: "message", id: "first-quayside-tools" },
    { kind: "page", page: "resume" },
    { kind: "portfolio" },
  ],
  meet: [
    { kind: "message", id: "first-ines-calder" },
    { kind: "message", id: "first-daniel-osei" },
    { kind: "reason" },
  ],
  map: [
    { kind: "message", id: "first-clearwell-clinics" },
    { kind: "watch" },
    { kind: "page", page: "brief" },
  ],
};

const SHOWN = 3;

function isOpen(work: Work, id: string, target: ApprovalTarget): boolean {
  if (work.approved.includes(id)) return false;
  if (target.kind === "message") {
    const message = work.messages.find((entry) => entry.id === target.id);
    return !message || message.status === "waiting";
  }
  if (target.kind === "item") return !itemDecided(target.name)(work);
  if (target.kind === "offer") return !offerSettled(work);
  if (target.kind === "portfolio") return !linkSettled(work);
  if (target.kind === "sources") return !numberPicked(work);
  if (target.kind === "reply") return !work.replySent;
  return true;
}

function messageApproval(draftWord: string, { id, about, draft }: Message): HomeApproval {
  const word = `${draftWord.charAt(0).toUpperCase()}${draftWord.slice(1)}`;
  return {
    id,
    title: `${word} to ${draft.to}`,
    why:
      about === draft.to
        ? draft.subject
        : `${about}, ${draft.subject.charAt(0).toLowerCase()}${draft.subject.slice(1)}`,
    label: `Read the ${draftWord}`,
    target: { kind: "message", id },
  };
}

/** A new account asks about its own messages and one question, and nothing else. */
function newApprovals(pipeline: PipelineKey, work: Work): HomeApproval[] {
  const { draftWord, firstApprovals: planned } = INFO[pipeline];
  const question = planned[decisionPlace(pipeline)];
  const target = FIRST_TARGETS[pipeline][decisionPlace(pipeline)];
  return [
    ...waitingMessages(work).map((message) => messageApproval(draftWord, message)),
    ...(question && target && decisionOpen(pipeline, work)
      ? [{ ...question, id: decisionId(pipeline), target }]
      : []),
  ];
}

export interface OnTheWay {
  id: string;
  about: string;
  title: string;
  detail: string;
  sent: boolean;
}

/** Messages of a new account that left or have a time, as long as nobody answered. */
export function onTheWay(work: Work): OnTheWay[] {
  if (!isNewAccount(work)) return [];
  const further = new Set(work.board.slice(2).flatMap(({ cards }) => cards.map(({ id }) => id)));
  return work.messages.flatMap(({ id, about, status, sendAt, draft }) => {
    if (further.has(id) || (status !== "sent" && status !== "scheduled")) return [];
    const sent = status === "sent";
    return [
      {
        id,
        about,
        sent,
        title: sent ? `Sent to ${draft.to}` : `Goes to ${draft.to} ${goesAt(sendAt)}`,
        detail: sent ? "We watch for a reply" : "You can still change or stop it",
      },
    ];
  });
}

/** The line under an approval, counted or told as it is now. */
function whyNow(work: Work, target: ApprovalTarget, why: string): string {
  if (target.kind === "portfolio") return linkAsked(work.items);
  const said = target.kind === "offer" ? offerSaid(work) : null;
  return said ? `${said.text}. ${why}` : why;
}

/** What waits for a yes. When a shipped one is done, the next unread message takes its place. */
export function approvalsFor(
  pipeline: PipelineKey,
  work: Work,
  draftWord: string,
  /** What the big card on Home shows already, as the id of a message or the name of a page. */
  shown = "",
): HomeApproval[] {
  const isShown = ({ target }: HomeApproval) =>
    target.kind === "message" ? target.id === shown : target.kind === shown;
  if (isNewAccount(work)) return newApprovals(pipeline, work).filter((entry) => !isShown(entry));
  const shipped = DATA[pipeline].approvals.flatMap((approval: Approval, index) => {
    const target = TARGETS[pipeline][index];
    if (!target) return [];
    const { title, why, label } = approval;
    return [{ id: title, title, why: whyNow(work, target, why), label, target }];
  });
  const open = shipped.filter((approval) => isOpen(work, approval.id, approval.target));
  const listed = new Set(
    shipped.flatMap(({ target }) => (target.kind === "message" ? [target.id] : [])),
  );
  const more = waitingMessages(work)
    .filter((message) => !listed.has(message.id))
    .map((message) => messageApproval(draftWord, message));
  return [...open, ...more].filter((entry) => !isShown(entry)).slice(0, SHOWN);
}

/** A message that setup already wrote keeps its own id, with the edits made there. */
function writtenInSetup(work: Work, target: ApprovalTarget): ApprovalTarget {
  if (target.kind !== "message") return target;
  const id =
    target.id === "first-clearwell-clinics" ? "farah-nadeem" : target.id.replace("first-", "");
  return work.messages.some((message) => message.id === id) ? { kind: "message", id } : target;
}

/** The three decisions of the first day. */
export function firstApprovals(pipeline: PipelineKey, work: Work): HomeApproval[] {
  if (isNewAccount(work)) return newApprovals(pipeline, work);
  return INFO[pipeline].firstApprovals.flatMap(({ title, why, label }, index) => {
    const planned = FIRST_TARGETS[pipeline][index];
    const target = planned && writtenInSetup(work, planned);
    const id = `first ${title}`;
    return target && isOpen(work, id, target) ? [{ id, title, why, label, target }] : [];
  });
}

export function approve(pipeline: PipelineKey, id: string, title: string, detail: string) {
  return changeWork(pipeline, (work) =>
    log({ ...work, approved: [...work.approved, id] }, title, detail),
  );
}

const LOOKS_LIKE_LINK = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i;
export const looksLikeLink = (text: string) => LOOKS_LIKE_LINK.test(text.trim());

/** A portfolio link closes one gap in every job that asks for it. */
export function addPortfolio(pipeline: PipelineKey, link: string): () => void {
  return changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        approved: [...work.approved, HAS_LINK],
        items: work.items.map((item) => {
          if (item.missing !== PORTFOLIO) return item;
          const [shown = "0", asked = "0"] = (item.skills ?? "").split("/");
          return {
            ...item,
            missing: Number(shown) + 1 < Number(asked) ? "Your resume" : "Nothing",
            skills: `${Math.min(Number(shown) + 1, Number(asked))}/${asked}`,
          };
        }),
      },
      "You added a portfolio link",
      link,
    ),
  );
}

/** Watches every company in one part of the market. */
export function watchPart(pipeline: PipelineKey, id: string, part: string): () => void {
  return changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        approved: [...work.approved, id],
        items: work.items.map((item) => (item.sub === part ? { ...item, watching: true } : item)),
      },
      `You watch ${part.toLowerCase()}`,
      "We tell you when something changes",
    ),
  );
}
