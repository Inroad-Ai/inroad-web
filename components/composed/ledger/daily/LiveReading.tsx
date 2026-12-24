import type { PipelineData } from "@/lib/ledger/types";

import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

export function LiveReading({
  page,
  moving,
}: {
  page: PipelineData["live"]["page"];
  moving: boolean;
}) {
  return (
    <Section title={moving ? "Reading right now" : "The last page we read"}>
      <div className="rdn">
        <div className="brb">
          <i />
          <i />
          <i />
          <span>{page.source}</span>
        </div>
        <div className="rdp">
          <i className="ln0" style={{ width: "60%" }} />
          <i className="ln0" style={{ width: "88%" }} />
          <p>
            {page.before} <mark>{page.mark}</mark>
            {page.after.startsWith(".") ? "" : " "}
            {page.after}
          </p>
          <i className="ln0" style={{ width: "92%" }} />
          <i className="ln0" style={{ width: "74%" }} />
          <i className="ln0" style={{ width: "40%" }} />
        </div>
      </div>
      <p className="fn lvn">
        <Icon name="link" size={13} /> We keep the marked line as proof.
      </p>
    </Section>
  );
}
