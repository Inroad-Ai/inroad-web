"use client";

import { filterGroups, optionsOf, passesFilters, toggleOff } from "@/lib/ledger/list-filter";
import { listViews } from "@/lib/ledger/list-view";
import { itemsWord } from "@/lib/ledger/list-facts";
import { closePanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** Ticks for every value in the list. The list behind the panel follows at once. */
export function FilterPanel({ arg }: LayerProps) {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const { off } = useStore(listViews.of(pipeline));
  const stay = items.filter((item) => passesFilters(pipeline, item, off)).length;
  const groups = [...filterGroups(pipeline)].sort(
    (a, b) => Number(b.id === arg) - Number(a.id === arg),
  );
  const change = (next: typeof off) =>
    listViews.change(pipeline, (view) => ({ ...view, off: next }));

  return (
    <SidePanel
      title="Show only"
      footer={
        <>
          <Button look="primary" onClick={closePanel}>
            {`Show ${stay} ${itemsWord(pipeline, stay)}`}
          </Button>
          <Button look="quiet" onClick={() => change({})}>
            Show all
          </Button>
        </>
      }
    >
      {groups.map((group) => (
        <section key={group.id} aria-label={group.name}>
          <h3>{group.name}</h3>
          <ul className="flt">
            {optionsOf(group, items).map(({ name, count }) => {
              const on = !off[group.id]?.includes(name);
              return (
                <li key={name}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => change(toggleOff(off, group.id, name))}
                  >
                    <span className={on ? "cb on" : "cb"}>
                      {on ? <Icon name="check" size={12} /> : null}
                    </span>
                    {name}
                    <i>
                      <em style={{ width: `${(count / items.length) * 100}%` }} />
                    </i>
                    <b>{count}</b>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div className="pv" aria-live="polite">
        <b>
          {stay} of {items.length} stay
        </b>
        <p>
          {stay === items.length
            ? "Take a tick away to see the list get shorter."
            : `${items.length - stay} ${items.length - stay === 1 ? "is" : "are"} hidden, not deleted.`}
        </p>
      </div>
    </SidePanel>
  );
}
