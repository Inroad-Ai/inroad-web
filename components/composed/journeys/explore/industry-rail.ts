import type { RailStep } from "@/components/ui/StepRail";
import type { PartId, PartStep } from "@/lib/explore/industry-steps";

const ICON: Record<PartId, string> = {
  companies: "building",
  parts: "layers",
  news: "trend",
  people: "users",
  problems: "target",
  primer: "book",
  communities: "globe",
};

export const railOf = (parts: PartStep[]): RailStep[] =>
  parts.map((part) => ({ ...part, icon: ICON[part.id] }));
