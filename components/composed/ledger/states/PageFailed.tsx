"use client";

import type { PageKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { PAGE_COPY } from "./page-copy";
import { useLeaveState } from "./use-page-state";

interface PageFailedProps {
  page: PageKey;
  onRetry: () => void;
}

/** What broke, what is safe, and two ways on: try again, or work with the last good copy. */
export function PageFailed({ page, onRetry }: PageFailedProps) {
  const leave = useLeaveState();
  return (
    <div className="g0" role="alert">
      <div className="gic am">
        <Icon name="wifi" size={30} />
      </div>
      <p className="big">{PAGE_COPY[page].failed}</p>
      <p className="ld">Nothing is lost. The last good copy is from today at 08:10.</p>
      <div className="rw">
        <Button look="primary" icon="ref" onClick={onRetry}>
          Open it again
        </Button>
        <Button
          onClick={() => {
            leave();
            showToast("This is the copy from 08:10");
          }}
        >
          Show the copy from 08:10
        </Button>
      </div>
    </div>
  );
}
