import { applyBounce, readThreadsNow, writeThreadsNow } from "../messages";
import { markFollowUpDue, reply, type Thread } from "../messages-machine";
import { declineFirstWaiting, matchFirstLooking } from "../requests";
import type { MockAction } from "../types";

const hasGone = (t: Thread) =>
  t.sequence.sent > 0 && (t.status === "Sent" || t.status === "Follow-up due");

/** The newest thread that has gone out and is still waiting. */
function target(list: Thread[]): Thread | undefined {
  return [...list].reverse().find(hasGone);
}

/** Scenario buttons for the mock panel. */
export const peopleActions: MockAction[] = [
  {
    id: "people-match",
    label: "Match the helper request",
    hint: "Sara's introduction request finds David Ahn and waits for his answer.",
    run: matchFirstLooking,
  },
  {
    id: "people-decline",
    label: "Decline",
    hint: "The matched helper says no. The requester only sees: It did not go ahead.",
    run: declineFirstWaiting,
  },
  {
    id: "msg-reply",
    label: "Reply arrives",
    hint: "The newest sent message gets a reply. Its follow-ups stop.",
    run: () => {
      const list = readThreadsNow();
      const t = target(list);
      if (t) writeThreadsNow(list.map((x) => (x === t ? reply(x) : x)));
    },
  },
  {
    id: "msg-bounce",
    label: "Email bounces",
    hint: "The newest sent message bounces. We suggest the next person with a draft to review.",
    run: () => {
      const list = readThreadsNow();
      const t = target(list);
      if (t) writeThreadsNow(applyBounce(list, t.personId, t.owner));
    },
  },
  {
    id: "msg-followup",
    label: "Follow-up comes due",
    hint: "The newest sent message has had no reply. A follow-up is due for your review.",
    run: () => {
      const list = readThreadsNow();
      const t = [...list].reverse().find((x) => x.status === "Sent");
      if (t) writeThreadsNow(list.map((x) => (x === t ? markFollowUpDue(x) : x)));
    },
  },
];
