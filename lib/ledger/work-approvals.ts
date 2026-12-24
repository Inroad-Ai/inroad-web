import { DATA, INFO } from "./data";
import { nobodyFound } from "./draft-plain";
import type { Approval, PipelineKey } from "./types";
import type { Work } from "./work";
import { changeWork, log, waitingMessages } from "./work";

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
  if (target.kind === "item") {
    const item = work.items.find((entry) => entry.name === target.name);
    return Boolean(item && nobodyFound(item));
  }
  if (target.kind === "reply") return !work.replySent;
  return true;
}

/** What waits for a yes. When a shipped one is done, the next unread message takes its place. */
export function approvalsFor(pipeline: PipelineKey, work: Work, draftWord: string): HomeApproval[] {
  const shipped = DATA[pipeline].approvals.flatMap((approval: Approval, index) => {
    const target = TARGETS[pipeline][index];
    if (!target) return [];
    const { title, why, label } = approval;
    return [{ id: title, title, why, label, target }];
  });
  const open = shipped.filter((approval) => isOpen(work, approval.id, approval.target));
  const listed = new Set(
    shipped.flatMap(({ target }) => (target.kind === "message" ? [target.id] : [])),
  );
  const word = `${draftWord.charAt(0).toUpperCase()}${draftWord.slice(1)}`;
  const more = waitingMessages(work)
    .filter((message) => !listed.has(message.id))
    .map((message): HomeApproval => ({
      id: message.id,
      title: `${word} to ${message.draft.to}`,
      why:
        message.about === message.draft.to
          ? message.draft.subject
          : `${message.about}, ${message.draft.subject.charAt(0).toLowerCase()}${message.draft.subject.slice(1)}`,
      label: `Read the ${draftWord}`,
      target: { kind: "message", id: message.id },
    }));
  return [...open, ...more].slice(0, SHOWN);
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

const PORTFOLIO = "Portfolio link";

/** A portfolio link closes one gap in every job that asks for it. */
export function addPortfolio(pipeline: PipelineKey, id: string, link: string): () => void {
  return changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        approved: [...work.approved, id],
        items: work.items.map((item) => {
          if (item.missing !== PORTFOLIO) return item;
          const [shown = "0", asked = "0"] = (item.skills ?? "").split("/");
          return {
            ...item,
            missing: "Nothing",
            skills: `${Math.min(Number(shown) + 1, Number(asked))}/${asked}`,
          };
        }),
      },
      "You added a portfolio link",
      link,
    ),
  );
}

/** Settles how many people work at a company when two sources disagree. */
export function pickPeople(pipeline: PipelineKey, id: string, name: string, people: string) {
  return changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        approved: [...work.approved, id],
        items: work.items.map((item) => (item.name === name ? { ...item, people } : item)),
      },
      `You chose ${people} people for ${name}`,
      "Two sources disagreed",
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
