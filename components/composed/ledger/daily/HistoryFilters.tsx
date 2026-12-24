"use client";

import { KINDS, WHO } from "@/lib/ledger/history-list";
import type { Kind, Who } from "@/lib/ledger/history-list";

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
      <select
        className="in phw"
        aria-label="Who did it"
        value={who}
        onChange={(event) => onWho(WHO.find((name) => name === event.target.value) ?? "All")}
      >
        {WHO.map((name) => (
          <option key={name} value={name}>
            {WHO_NAMES[name]}
          </option>
        ))}
      </select>
      <select
        className="in"
        aria-label="What it is about"
        value={kind}
        onChange={(event) => onKind(KINDS.find((name) => name === event.target.value) ?? KINDS[0])}
      >
        {KINDS.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </div>
  );
}
