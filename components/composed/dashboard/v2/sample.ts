// The Companies table can offer extra columns once there is real data behind
// them; there is none yet, so the list is empty and the picker is hidden.

export interface ExtraColumn {
  id: string;
  label: string;
  icon: string;
  group: "Find" | "People" | "Signals";
}

export const EXTRA_COLUMNS: ExtraColumn[] = [];
