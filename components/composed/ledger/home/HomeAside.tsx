"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";

import { usePipeline } from "../shell/PipelineContext";
import { BoneRows } from "../ui/Bone";
import { Section } from "../ui/Section";

export function HomeAside({ loading = false }: { loading?: boolean }) {
  const { pipeline, data } = usePipeline();
  const router = useRouter();
  return (
    <aside>
      <Section title="This week">
        <ol className="wks">
          {data.week.map((entry) => (
            <li key={entry.day} className={entry.tone}>
              <b>{entry.day}</b>
              {entry.text ? <span>{entry.text}</span> : <span className="mu">Free</span>}
            </li>
          ))}
        </ol>
      </Section>
      <Section
        title="Working now"
        side={
          <button
            type="button"
            className="lk"
            onClick={() => router.push(pageHref(pipeline, "live"))}
          >
            Watch
          </button>
        }
      >
        {loading ? (
          <BoneRows rows={2} widths={[62]} />
        ) : (
          <ul className="wn">
            {data.working.map((entry) => (
              <li key={entry.title}>
                <span className="sn" />
                <div>
                  <b>{entry.title}</b>
                  <small>{entry.detail}</small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </aside>
  );
}
