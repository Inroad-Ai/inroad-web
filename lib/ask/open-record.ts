const RECORD =
  /^\/(?:companies|contacts|messages|conversations)\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:\/|$)/i;

/** The id of the company or person whose page is open, so "move this" means it. */
export function openRecord(pathname: string): string | null {
  return RECORD.exec(pathname)?.[1] ?? null;
}
