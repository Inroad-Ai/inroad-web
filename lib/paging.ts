export interface ListPage {
  page: number;
  resetOn: string;
}

/** Opens a page of a list. Asking for the one already open gives back the same object, so React
 * does not draw again: an effect that keeps a page open would otherwise never stop, and the
 * menu could not leave the page. */
export function moveTo(page: number, resetOn: string): (at: ListPage) => ListPage {
  return (at) => (at.page === page && at.resetOn === resetOn ? at : { page, resetOn });
}
