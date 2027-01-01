import type { SearchAsk } from "./IndustrySearch";
import { SearchResult } from "./SearchResult";

/** What was pressed may be gone once the answer shows, so the keyboard moves to the answer. */
const focusOnMount = (el: HTMLElement | null) => el?.focus();

/** The answer to one search, with the keyboard on it. */
export function SearchAnswer({ ask, onClose }: { ask: SearchAsk; onClose: () => void }) {
  return (
    <div
      key={`${ask.words}:${ask.location ?? ""}`}
      ref={focusOnMount}
      tabIndex={-1}
      className="outline-none"
    >
      <SearchResult ask={ask} onClose={onClose} />
    </div>
  );
}
