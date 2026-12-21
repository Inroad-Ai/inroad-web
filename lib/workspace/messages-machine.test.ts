import { describe, expect, it } from "vitest";

import {
  approve,
  bounce,
  canSend,
  draftFollowUp,
  edit,
  markFollowUpDue,
  markNoReply,
  matchesFilter,
  newDraft,
  reject,
  reply,
  send,
  stop,
  submitForReview,
  type Thread,
} from "./messages-machine";

const base = (): Thread =>
  newDraft({
    owner: "a@b.test",
    personId: "maya-reyes",
    personName: "Maya Reyes",
    personRole: "Engineering manager",
    subject: "Hello",
    body: "Body",
    sources: [],
    maxMessages: 3,
  });

const approved = () => approve(submitForReview(base()));
const sent = () => send(approved());

describe("message state machine", () => {
  it("starts as a draft and cannot be sent", () => {
    const t = base();
    expect(t.status).toBe("Draft");
    expect(send(t).status).toBe("Draft");
    expect(canSend(t)).toBe(false);
  });

  it("does not send straight from review without approval", () => {
    const t = submitForReview(base());
    expect(t.status).toBe("Ready for review");
    expect(send(t).status).toBe("Ready for review");
  });

  it("will not submit an empty draft", () => {
    expect(submitForReview(edit(base(), { subject: "Hello", body: "  " })).status).toBe("Draft");
  });

  it("is Sent only after approve and send, and keeps the text as sent", () => {
    const t = sent();
    expect(t.status).toBe("Sent");
    expect(t.asSent).toHaveLength(1);
    expect(t.asSent[0].body).toBe("Body");
    expect(t.sequence).toEqual({ max: 3, sent: 1, active: true });
  });

  it("cancels approval when an approved message is edited", () => {
    const t = edit(approved(), { subject: "Hello", body: "New" });
    expect(t.status).toBe("Ready for review");
    expect(canSend(t)).toBe(false);
  });

  it("rejecting returns to draft", () => {
    expect(reject(submitForReview(base())).status).toBe("Draft");
    expect(reject(sent()).status).toBe("Sent");
  });

  it("a follow-up needs its own approval", () => {
    const due = markFollowUpDue(sent());
    expect(due.status).toBe("Follow-up due");
    const draft = draftFollowUp(due, { subject: "Re: Hello", body: "Nudge" });
    expect(draft.status).toBe("Ready for review");
    expect(send(draft).status).toBe("Ready for review");
    const out = send(approve(draft));
    expect(out.status).toBe("Sent");
    expect(out.sequence.sent).toBe(2);
    expect(out.asSent).toHaveLength(2);
  });

  it("stops following up once the maximum is reached", () => {
    let t = sent();
    t = send(approve(draftFollowUp(markFollowUpDue(t), { subject: "s", body: "b" })));
    t = send(approve(draftFollowUp(markFollowUpDue(t), { subject: "s", body: "b" })));
    expect(t.sequence.active).toBe(false);
    expect(markFollowUpDue(t).status).toBe("Sent");
  });

  it("a reply stops the sequence and discards a waiting follow-up", () => {
    const waiting = draftFollowUp(markFollowUpDue(sent()), { subject: "s", body: "b" });
    const t = reply(waiting);
    expect(t.status).toBe("Replied");
    expect(t.sequence.active).toBe(false);
    expect(t.followUp).toBe(false);
    expect(markFollowUpDue(t).status).toBe("Replied");
  });

  it("nothing can reply to a message that was never sent", () => {
    expect(reply(base()).status).toBe("Draft");
    expect(bounce(base()).status).toBe("Draft");
  });

  it("a bounce stops and records the suggested next person", () => {
    const t = bounce(sent(), { personId: "tomas-keller", name: "Tomas Keller", why: "Same team" });
    expect(t.status).toBe("Bounced");
    expect(t.sequence.active).toBe(false);
    expect(t.suggestion?.name).toBe("Tomas Keller");
  });

  it("a reply is not overwritten by a bounce", () => {
    expect(bounce(reply(sent())).status).toBe("Replied");
  });

  it("stop and mark no reply end the sequence", () => {
    expect(stop(sent()).status).toBe("Stopped");
    expect(markNoReply(markFollowUpDue(sent())).status).toBe("Stopped");
    expect(markNoReply(base()).status).toBe("Draft");
  });

  it("never uses delivered, read or opened wording in events", () => {
    const t = reply(sent());
    expect(t.events.map((e) => e.text).join(" ")).not.toMatch(/delivered|\bread\b|opened/i);
  });

  it("filters threads", () => {
    expect(matchesFilter(sent(), "Sent")).toBe(true);
    expect(matchesFilter(base(), "Sent")).toBe(false);
    expect(matchesFilter({ ...base(), status: "Scheduled" }, "Scheduled")).toBe(true);
    expect(matchesFilter(sent(), "Scheduled")).toBe(false);
    expect(matchesFilter(reply(sent()), "Replied")).toBe(true);
    expect(matchesFilter(submitForReview(base()), "Needs you")).toBe(true);
    expect(matchesFilter(sent(), "Needs you")).toBe(false);
  });
});
