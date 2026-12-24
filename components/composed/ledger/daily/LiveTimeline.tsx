import { axisLength, clockAt } from "@/lib/ledger/live-run";
import type { HelperView } from "@/lib/ledger/live-run";

import { Icon } from "../ui/Icon";

const ICONS: Record<string, string> = {
  Finder: "search",
  Writer: "edit",
  Listener: "mic",
  Matcher: "split",
  Mapper: "map",
  Counter: "hash",
  Reader: "eye",
  "People finder": "ppl",
  "Email checker": "mail",
  "Resume helper": "file",
  "Link finder": "link",
  "Manners check": "shield",
  "Price reader": "card",
  "Source checker": "check",
};

interface LiveTimelineProps {
  helpers: HelperView[];
  seconds: number;
  startedAt: string;
  moving: boolean;
}

export function LiveTimeline({ helpers, seconds, startedAt, moving }: LiveTimelineProps) {
  const axis = axisLength(seconds);
  const at = (value: number) => `${(value / axis) * 100}%`;
  return (
    <div className="gnt">
      <div className="gax" aria-hidden="true">
        <span />
        {[0, 1, 2].map((part) => (
          <i key={part}>{clockAt(startedAt, (axis / 3) * part)}</i>
        ))}
        <i>{moving ? "Now" : clockAt(startedAt, axis)}</i>
      </div>
      {helpers.map((helper) => {
        const on = helper.working && moving;
        return (
          <div className="gr0" key={helper.name}>
            <div className="f1">
              <i className={`ico ${on ? "bl" : ""}`}>
                <Icon name={ICONS[helper.name] ?? "eye"} size={15} />
              </i>
              <span>
                <b>{helper.name}</b>
                <small>{helper.does}</small>
              </span>
            </div>
            <div className="gtr" aria-hidden="true">
              {helper.spans.map((span) => (
                <em
                  key={span.start}
                  className={span.on && moving ? "on" : ""}
                  style={{ left: at(span.start), width: at(span.length) }}
                />
              ))}
              <u style={{ left: at(seconds) }} />
            </div>
            <p>
              {on ? <span className="sn" /> : null}
              {helper.text}
            </p>
          </div>
        );
      })}
    </div>
  );
}
