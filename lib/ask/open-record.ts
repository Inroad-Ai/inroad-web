const RECORD =
  /^\/(?:companies|contacts|messages|conversations)\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:\/|$)/i;

let shown: string | null = null;

/** For a panel whose address does not carry an id, such as a founder's company.
 * Returns the call that takes it back when the panel closes. */
export function showingRecord(id: string | null): () => void {
  shown = id;
  return () => {
    if (shown === id) shown = null;
  };
}

/** The id of the company or person whose page is open, so "move this" means it. */
export function openRecord(pathname: string): string | null {
  return RECORD.exec(pathname)?.[1] ?? shown;
}
