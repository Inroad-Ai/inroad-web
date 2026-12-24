import { DATA, INFO } from "@/lib/ledger/data";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PipelineKey } from "@/lib/ledger/types";

import { Icon } from "../../ui/Icon";

const WAYS: Record<PipelineKey, string> = {
  find: "From your website to your first yes",
  job: "From your resume to an offer",
  meet: "From “I wish I knew them” to a call",
  map: "From a question to a brief you can share",
};
const REASONS = [
  [
    "clock",
    "See it happen",
    "Results appear one by one while we read. You never wait for a blank page.",
  ],
  ["link", "Proof on every line", "Open the page each fact came from."],
  ["shield", "You say yes first", "We write. You read, change and send."],
  ["mic", "Just say it", "Talk instead of typing, on every page."],
] as const;

/** The four pipelines and why people trust them. */
export function LandingWays({
  pipeline,
  onPick,
}: {
  pipeline: PipelineKey;
  onPick: (pipeline: PipelineKey) => void;
}) {
  return (
    <>
      <section className="l4">
        <h2>One place, four ways in</h2>
        <div>
          {PIPELINE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={key === pipeline ? "on" : ""}
              aria-pressed={key === pipeline}
              onClick={() => onPick(key)}
            >
              <i>
                <Icon name={INFO[key].icon} size={20} />
              </i>
              <b>{INFO[key].name}</b>
              <p>{WAYS[key]}</p>
              <span className="mst">
                {DATA[key].board.map(({ name }, index, all) => (
                  <em key={name} className={index === all.length - 1 ? "on" : ""}>
                    {name}
                  </em>
                ))}
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="l3" aria-label="Why it works">
        {REASONS.map(([icon, title, text]) => (
          <div key={title}>
            <i className="ico bl">
              <Icon name={icon} size={18} />
            </i>
            <b>{title}</b>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
