"use client";

import type { Draft } from "@/lib/ledger/types";

import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";

interface MailHeadProps {
  draft: Draft;
  withResume: boolean;
  /** Set while the message is being edited. */
  subject?: string;
  onSubject?: (subject: string) => void;
}

export function MailHead({ draft, withResume, subject, onSubject }: MailHeadProps) {
  return (
    <>
      <div className="mr">
        <span>To</span>
        <b>{draft.to}</b>
        <span className="mu rol">{draft.role}</span>
        <span className="gx" />
        <Chip>{draft.emailState}</Chip>
      </div>
      <div className="mr sub0">
        <span />
        <span className="mu">
          {draft.email ? `${draft.email}. ` : ""}
          {draft.emailNote}
        </span>
      </div>
      <div className="mr">
        <span>Subject</span>
        {onSubject ? (
          <input
            type="text"
            className="msb"
            aria-label="Subject"
            value={subject}
            onChange={(event) => onSubject(event.target.value)}
          />
        ) : (
          <b>{draft.subject}</b>
        )}
        {withResume ? (
          <>
            <span className="gx" />
            <span className="att">
              <Icon name="file" size={15} />
              Resume attached
            </span>
          </>
        ) : null}
      </div>
    </>
  );
}
