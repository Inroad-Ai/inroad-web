"use client";

import {
  DATA_FILE,
  DELETE_DAY,
  downloadEverything,
  planDelete,
} from "@/lib/ledger/settings-account";
import { closeDialog, showToast } from "@/lib/ledger/ui-store";

import { Dialog } from "../overlays/Dialog";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

import { useSettings } from "./use-settings";

/** Asks first. After a yes it stays open with the date and a way to stop it. */
export function DeleteAccountDialog() {
  const { pipeline } = usePipeline();
  const { settings } = useSettings();
  const download = () => {
    downloadEverything();
    showToast(`Saved as ${DATA_FILE}`);
  };
  if (settings.deleteOn)
    return (
      <Dialog
        title={`Your account will be deleted on ${settings.deleteOn}`}
        actions={
          <>
            <Button
              look="primary"
              onClick={() => {
                const undo = planDelete(pipeline, false);
                closeDialog();
                showToast("Stopped. Your account stays", undo);
              }}
            >
              Stop it, keep my account
            </Button>
            <Button icon="dl" onClick={download}>
              Download everything
            </Button>
            <Button look="quiet" onClick={closeDialog}>
              Close
            </Button>
          </>
        }
      >
        Until then everything works. You can stop it here or in Settings, under Your data.
      </Dialog>
    );
  return (
    <Dialog
      title="Delete your account?"
      actions={
        <>
          <Button look="primary" icon="dl" onClick={download}>
            Download everything first
          </Button>
          <Button look="danger" onClick={() => planDelete(pipeline, true)}>
            Delete my account
          </Button>
          <Button onClick={closeDialog}>Keep it</Button>
        </>
      }
    >
      Everything is deleted after 30 days, on {DELETE_DAY}: your lists, messages and files. Until
      then you can come back and stop it.
    </Dialog>
  );
}
