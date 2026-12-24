"use client";

import { closeDialog } from "@/lib/ledger/ui-store";

import { Dialog } from "../overlays/Dialog";
import { Button } from "../ui/Button";

export function DeleteAccountDialog() {
  return (
    <Dialog title="Delete your account?" actions={<Button onClick={closeDialog}>Keep it</Button>}>
      Everything goes on 11 January: your lists, messages and files. Until then you can come back
      and stop it.
    </Dialog>
  );
}
