"use client";

import type { ReactNode } from "react";

import { ListTools } from "@/components/ui/ListTools";
import { BOARD_COLUMNS } from "@/lib/data/conversations";
import type { ConversationFilters } from "@/lib/data/conversation-list";

/** Find a conversation by name, stage or whose turn it is. */
export function ConversationTools({
  filters,
  text,
  onText,
  onSet,
  onClear,
  found,
  children,
}: {
  filters: ConversationFilters;
  text: string;
  onText: (text: string) => void;
  onSet: (patch: Record<string, string>) => void;
  onClear: () => void;
  /** Conversations left once the filters are on. */
  found: number;
  children?: ReactNode;
}) {
  return (
    <ListTools
      find={{ label: "Search names or companies", value: text, onChange: onText }}
      filters={[
        {
          id: "stage",
          label: "Stage",
          value: filters.stage,
          options: [
            { id: "", label: "Any stage" },
            ...BOARD_COLUMNS.map(({ id, label }) => ({ id, label })),
          ],
          onChange: (id) => onSet({ stage: id }),
        },
        {
          id: "turn",
          label: "Whose turn it is",
          value: filters.mine ? "yours" : "",
          options: [
            { id: "", label: "Everyone" },
            { id: "yours", label: "Waiting for you" },
          ],
          onChange: (id) => onSet({ turn: id }),
        },
      ]}
      panel={{
        result: found
          ? `Show ${found} ${found === 1 ? "conversation" : "conversations"}`
          : "No conversation matches",
      }}
      onClear={text || filters.stage || filters.mine ? onClear : undefined}
    >
      {children}
    </ListTools>
  );
}
