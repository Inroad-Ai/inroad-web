"use client";

import { planDelete } from "@/lib/ledger/settings-account";
import { settingsStores } from "@/lib/ledger/settings-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** One quiet line while a delete is planned, so nobody is surprised on that day. */
export function DeleteLine() {
  const { pipeline } = usePipeline();
  const { deleteOn } = useStore(settingsStores.of(pipeline));
  if (!deleteOn) return null;
  return (
    <div className="dlnote" role="status">
      <Icon name="clock" size={15} />
      <span>Your account will be deleted on {deleteOn}.</span>
      <Button
        small
        onClick={() => showToast("Stopped. Your account stays", planDelete(pipeline, false))}
      >
        Stop it
      </Button>
    </div>
  );
}
