"use client";

import { useRouter } from "next/navigation";

import { isNewAccount } from "@/lib/ledger/account";
import { pageHref } from "@/lib/ledger/routes";
import type { Item, PipelineKey } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { ItemMark } from "../ui/ItemMark";
import { fitTone } from "../list/tones";

interface FirstRow {
  key: string;
  /** Name in the list, to open its panel. */
  item: string;
  name: string;
  middle: string;
  end: string;
  chip: boolean;
}

const ROWS: Record<PipelineKey, (row: string[]) => FirstRow> = {
  find: ([name = "", why = "", fit = ""]) => ({
    key: name,
    item: name,
    name,
    middle: why,
    end: fit,
    chip: true,
  }),
  job: ([role = "", company = "", , , , closes = ""]) => ({
    key: `${company}-${role}`,
    item: company,
    name: role,
    middle: company,
    end: `Closes ${closes}`,
    chip: false,
  }),
  meet: ([name = "", , why = "", open = ""]) => ({
    key: name,
    item: name,
    name,
    middle: why,
    end: open,
    chip: true,
  }),
  map: ([name = "", , why = "", when = ""]) => ({
    key: name,
    item: name,
    name,
    middle: why,
    end: when,
    chip: false,
  }),
};

/** A new account shows the list as it is now, in the same shape as the rows of setup. */
const FROM_ITEM: Record<PipelineKey, (item: Item) => string[]> = {
  find: ({ name, why, fit = "" }) => [name, why, fit],
  job: ({ name, role = "", closes = "" }) => [role, name, "", "", "", closes],
  meet: ({ name, sub, why, sure = "" }) => [name, sub, why, sure],
  map: ({ name, sub, why, changedOn = "" }) => [name, sub, why, changedOn],
};

export function FirstTable() {
  const { pipeline, info } = usePipeline();
  const work = useWork();
  const { items } = work;
  const router = useRouter();
  const all = isNewAccount(work) ? items.map(FROM_ITEM[pipeline]) : info.rows;
  const rows = all.slice(0, 5).map(ROWS[pipeline]);
  const open = (name: string) => {
    const item = items.find((entry) => entry.name === name);
    if (item) openPanel("item", String(item.index));
    else router.push(pageHref(pipeline, "list"));
  };
  return (
    <section className="bxs tbx">
      <div className="th0">
        <h2>
          {all.length} {all.length === 1 ? info.unitOne : info.unit}
        </h2>
        <span className="gx" />
        <Button look="quiet" small onClick={() => router.push(pageHref(pipeline, "list"))}>
          See all
        </Button>
      </div>
      <table className="t hmt">
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} onClick={() => open(row.item)}>
              <td>
                <button
                  type="button"
                  className="f1"
                  onClick={(event) => {
                    event.stopPropagation();
                    open(row.item);
                  }}
                >
                  <ItemMark name={row.item} size={22} />
                  <b>{row.name}</b>
                </button>
              </td>
              <td>{row.middle}</td>
              <td>
                {row.chip ? (
                  <Chip tone={row.end === "Says so" ? "gr" : fitTone(row.end)}>{row.end}</Chip>
                ) : (
                  row.end
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
