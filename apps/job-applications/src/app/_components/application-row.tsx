import { cn } from "@repo/ui/lib/utils";
import Link from "next/link";
import type { ApplicationSummary } from "../../lib/applications";
import type { Stage } from "../../lib/stage-rules";
import { StageBadge } from "./stage-badge";

type ApplicationRowProps = {
  application: ApplicationSummary;
  stage: Stage;
  daysSince: number;
  selected: boolean;
};

export function ApplicationRow({ application, stage, daysSince, selected }: ApplicationRowProps) {
  const { id, company, vacancyTitle } = application;
  return (
    <Link
      href={`/?id=${id}`}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
        selected && "bg-primary text-primary-foreground hover:bg-primary",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{company}</span>
        <span className="block truncate text-xs opacity-70">{vacancyTitle}</span>
      </span>
      <StageBadge stage={stage} />
      <span
        className="w-7 text-right text-xs opacity-60"
        title="Days since the latest Stage change"
      >
        {daysSince}d
      </span>
    </Link>
  );
}
