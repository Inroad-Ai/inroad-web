"use client";

import { waitingOnes } from "@/lib/ledger/live-limits";
import type { FoundView } from "@/lib/ledger/live-run";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { addItem } from "@/lib/ledger/work";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Bone } from "../ui/Bone";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { ItemMark } from "../ui/ItemMark";
import { Section } from "../ui/Section";

const isTone = (fit: string) => /^(Strong|Good|Fits|You can|Same)/.test(fit);

interface LiveFoundProps {
  found: FoundView[];
  /** "10 companies a day", from Settings. */
  limit: string;
}

export function LiveFound({ found, limit }: LiveFoundProps) {
  const { pipeline, data, info } = usePipeline();
  const work = useWork();
  const waits = waitingOnes(found, limit);

  const keep = (entry: FoundView) => {
    const [first = entry.name, second = ""] = entry.name.split(", ");
    const undo = addItem(pipeline, {
      id: `live-${entry.name.toLowerCase().replace(/[^a-z]+/g, "-")}`,
      name: pipeline === "job" ? second : first,
      sub: pipeline === "job" ? first : second,
      role: pipeline === "job" ? first : undefined,
      why: entry.why,
      fit: entry.fit,
      stage: "New",
    });
    showToast(`Added to ${data.pageNames.list}`, undo);
  };

  return (
    <Section title="Found so far">
      {found.length === 0 ? (
        <p className="mu">Nothing yet. The first one shows up here in a few seconds.</p>
      ) : (
        <table className="t2 cmp lvf">
          <thead className="sr">
            <tr>
              <th>Name</th>
              <th>Why</th>
              <th>How well it fits</th>
              <th>Your list</th>
            </tr>
          </thead>
          <tbody>
            {found.map((entry) => {
              const name = entry.name.split(", ")[pipeline === "job" ? 1 : 0] ?? entry.name;
              const mine = work.items.find((item) => item.name === name);
              return (
                <tr
                  key={entry.name}
                  className={entry.skippedBy || waits.has(entry.name) ? "lvx" : ""}
                >
                  <td>
                    <span className="f1">
                      <ItemMark name={name} size={24} />
                      <b>{entry.name}</b>
                    </span>
                  </td>
                  <td>
                    {entry.skippedBy
                      ? `Left out. You said: ${entry.skippedBy}`
                      : waits.has(entry.name)
                        ? "Waits for the next run. You have enough for today"
                        : entry.why || <Bone width="70%" />}
                  </td>
                  <td>
                    {entry.fit ? (
                      <Chip tone={isTone(entry.fit) ? undefined : "no"}>{entry.fit}</Chip>
                    ) : (
                      <Bone width={60} />
                    )}
                  </td>
                  <td>
                    {mine ? (
                      <Button
                        small
                        look="quiet"
                        onClick={() => openPanel("item", String(mine.index))}
                      >
                        Open it
                      </Button>
                    ) : entry.fit && !entry.skippedBy ? (
                      <Button small icon="plus" onClick={() => keep(entry)}>
                        Keep this {info.unitOne}
                      </Button>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Section>
  );
}
