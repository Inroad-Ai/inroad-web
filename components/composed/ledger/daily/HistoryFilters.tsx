"use client";

import { KINDS, WHO } from "@/lib/ledger/history-list";
import type { Kind, Who } from "@/lib/ledger/history-list";

import { SettingMenu } from "../decide/SettingMenu";
import { Icon } from "../ui/Icon";

interface HistoryFiltersProps {
  who: Who;
  kind: Kind;
  search: string;
  onWho: (who: Who) => void;
  onKind: (kind: Kind) => void;
  onSearch: (search: string) => void;
}

const WHO_NAMES: Record<Who, string> = {
  All: "Everybody",
  You: "Only you",
  InRoad: "Only InRoad",
};

export function HistoryFilters(props: HistoryFiltersProps) {
  const { who, kind, search, onWho, onKind, onSearch } = props;
  return (
    <div className="hsf" role="search">
      <label className="ask">
        <Icon name="search" size={15} />
        <input
          type="search"
          aria-label="Search the history"
          placeholder="Search the history"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>
      <span className="phw">
        <SettingMenu
          id="history-who"
          label="Who did it"
          value={WHO_NAMES[who]}
          options={WHO.map((name) => WHO_NAMES[name])}
          onPick={(picked) => onWho(WHO.find((name) => WHO_NAMES[name] === picked) ?? "All")}
        />
      </span>
      <SettingMenu
        id="history-kind"
        label="What it is about"
        value={kind}
        options={[...KINDS]}
        onPick={(picked) => onKind(KINDS.find((name) => name === picked) ?? KINDS[0])}
      />
    </div>
  );
}
