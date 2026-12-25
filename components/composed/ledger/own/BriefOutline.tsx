import { alsoFound } from "@/lib/ledger/own-brief";
import type { Brief } from "@/lib/ledger/own-brief";

import { Icon } from "../ui/Icon";

interface BriefOutlineProps {
  brief: Brief;
  onWrite: (part: "risk" | "next") => void;
}

const goTo = (id: string) => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const part = document.getElementById(`brief-${id}`);
  part?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  part?.focus({ preventScroll: true });
};

/** The parts of the page. A part that is missing gets written when you press it. */
export function BriefOutline({ brief, onWrite }: BriefOutlineProps) {
  const parts = [
    { id: "answer", name: "The answer", has: true },
    { id: "grew", name: "What grew", has: true },
    { id: "charge", name: "How they charge", has: true },
    { id: "say", name: "What people say", has: Boolean(brief.quote) },
    { id: "risk", name: "What could go wrong", has: Boolean(brief.risk) },
    { id: "next", name: "What we do next", has: Boolean(brief.next) },
    ...(alsoFound(brief).length ? [{ id: "notes", name: "Also found", has: true }] : []),
  ];
  return (
    <aside>
      <h2 className="h2">On this page</h2>
      <ol className="otl">
        {parts.map((part) => (
          <li key={part.id} className={part.has ? "ok" : "mi"}>
            <Icon name={part.has ? "check" : "plus"} size={14} />
            {part.has || part.id !== "say" ? (
              <button
                type="button"
                data-tip={part.has ? "Go to this part" : "Not written yet"}
                onClick={() => {
                  if (part.has || part.id === "risk") goTo(part.id);
                  else if (part.id === "next") onWrite("next");
                }}
              >
                {part.name}
              </button>
            ) : (
              <span>{part.name}: nothing yet</span>
            )}
          </li>
        ))}
      </ol>
      <p className="fn">Due Thursday 7 January</p>
    </aside>
  );
}
