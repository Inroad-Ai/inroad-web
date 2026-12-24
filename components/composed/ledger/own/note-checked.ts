import { changesStore } from "@/lib/ledger/own-changes";

/** After the pages were compared, the one price that moved is on the What changed page. */
export function noteChecked(): void {
  changesStore.set((current) => (current.checked ? current : { ...current, checked: true }));
}
