import { companyDisplayName } from "@/lib/company-brief";
import {
  PERSON_ROLE_LABEL,
  type CompanyDetail,
  type PersonDetail,
  type PersonStage,
} from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { SearchIcon } from "@/components/ui/Icons";
import { PersonStageBadge } from "@/components/ui/PersonStageBadge";
import { OutcomeBadge } from "../people/OutcomeBadge";
import { OutcomeControl } from "../people/OutcomeControl";
import { OutcomeUndoNotice } from "../people/OutcomeUndoNotice";
import { PersonStageMenu } from "../people/PersonStageMenu";
import type { OutcomeAction } from "../people/useOutcomeAction";
import { ContactFields } from "./ContactFields";
import { ContactReason } from "./ContactReason";
import type { StatusMessage } from "./useContactPerson";

export function ContactHeaderCard({
  detail,
  moving,
  moveError,
  enriching,
  enrichMessage,
  onMoveStage,
  onEnrich,
  company,
  outcome,
}: {
  detail: PersonDetail;
  moving: boolean;
  moveError: string;
  enriching: boolean;
  enrichMessage: StatusMessage | null;
  onMoveStage: (stage: PersonStage) => void;
  onEnrich: () => void;
  company: CompanyDetail | null;
  outcome: OutcomeAction;
}) {
  const hasAllContactInfo = Boolean(detail.email) && Boolean(detail.linkedin_url);

  return (
    <section aria-label="Contact" className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <Avatar name={detail.name} size="xl" />
        <PersonStageMenu
          name={detail.name}
          stage={detail.stage}
          trigger={moving ? "Moving..." : "Move stage"}
          disabled={moving}
          onMove={onMoveStage}
        />
      </div>

      <div className="min-w-0">
        <h2 className="break-words font-display text-2xl font-sans-semibold tracking-heading text-ink">
          {detail.name}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {detail.title ?? "Title not listed"} at{" "}
          {companyDisplayName({
            domain: detail.company_domain,
            homepage_title: detail.company_homepage_title,
          })}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{PERSON_ROLE_LABEL[detail.role_category]}</Badge>
          <PersonStageBadge stage={detail.stage} />
          <OutcomeBadge outcome={detail.outcome} />
        </div>
        <div className="mt-4">
          <p className="utility-label mb-2 text-ink-faint">How did reaching them go?</p>
          <OutcomeControl
            variant="chips"
            person={detail}
            disabled={outcome.busyId === detail.id}
            onMark={(next) => outcome.mark(detail, next)}
          />
          <OutcomeUndoNotice action={outcome} />
        </div>
        {moveError ? <Notice className="mt-3">{moveError}</Notice> : null}
      </div>

      <div className="border-t border-line pt-5">
        <ContactFields detail={detail} />
      </div>

      <div className="border-t border-line pt-5">
        <ContactReason detail={detail} company={company} />
      </div>

      <div className="border-t border-line pt-5">
        <Button
          variant="quiet"
          size="sm"
          type="button"
          icon={<SearchIcon />}
          onClick={onEnrich}
          loading={enriching}
          disabled={hasAllContactInfo}
        >
          {enriching ? "Looking up..." : "Find contact info"}
        </Button>
        {enrichMessage ? (
          <Notice tone={enrichMessage.isError ? "error" : "neutral"} size="xs" className="mt-3">
            {enrichMessage.text}
          </Notice>
        ) : hasAllContactInfo ? (
          <p className="mt-3 text-xs text-ink-faint">
            This contact already has an email and LinkedIn profile.
          </p>
        ) : null}
      </div>
    </section>
  );
}
