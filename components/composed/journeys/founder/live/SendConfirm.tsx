import { Button } from "@/components/ui/Button";

/** The one check before an email goes out. For an address nobody confirmed it says so here,
 * so there is no third click after the server asks again. */
export function SendConfirm({
  address,
  from,
  trusted,
  busy,
  ready,
  onSend,
  onCancel,
}: {
  address: string;
  /** "from sam@acme.com" */
  from: string;
  trusted: boolean;
  busy: boolean;
  ready: boolean;
  onSend: () => void;
  onCancel: () => void;
}) {
  return (
    <div role="group" aria-label="Check before sending" className="space-y-3">
      <p className="text-sm text-ink">
        Send this to <b className="break-all">{address}</b> {from}? You have a few seconds to undo
        it.
      </p>
      {trusted ? null : (
        <p className="text-sm text-ink-muted">
          Nobody confirmed this address, so it may bounce. Send it if you trust it.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button loading={busy} disabled={!ready} onClick={onSend}>
          Yes, send it
        </Button>
        <Button variant="quiet" disabled={busy} onClick={onCancel}>
          Not yet
        </Button>
      </div>
    </div>
  );
}
