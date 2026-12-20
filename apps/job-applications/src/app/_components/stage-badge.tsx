import { Badge, type BadgeColor } from "@repo/ui/components/badge";
import type { Stage } from "../../lib/stage-rules";

const stageColors: Record<Stage, BadgeColor> = {
  saved: "slate",
  applied: "blue",
  interviewing: "amber",
  offer: "violet",
  accepted: "emerald",
  rejected: "red",
  withdrawn: "zinc",
};

export function StageBadge({ stage }: { stage: Stage }) {
  return <Badge color={stageColors[stage]}>{stage}</Badge>;
}
