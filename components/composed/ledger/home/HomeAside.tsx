"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";

import { usePipeline } from "../shell/PipelineContext";
import { BoneRows } from "../ui/Bone";
import { Section } from "../ui/Section";

import { useWorking } from "./use-working";

export function HomeAside({ loading = false }: { loading?: boolean }) {
  const { pipeline, data } = usePipeline();
  const { working } = useWorking();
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
        ) : working.length === 0 ? (
          <p className="mu nyn">Nothing runs now. We look again tomorrow at 08:00.</p>
        ) : (
          <ul className="wn">
            {working.map((entry) => (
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
