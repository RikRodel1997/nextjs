"use client";

import { buttonVariants } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { isInDefaultList, matchesSearch } from "../../lib/application-list";
import type { Application } from "../../lib/applications";
import { currentStage, daysSince } from "../../lib/stage-rules";
import { ApplicationRow } from "./application-row";

type ApplicationListProps = {
  applications: Application[];
  selectedId: string | undefined;
  today: string;
};

export function ApplicationList({ applications, selectedId, today }: ApplicationListProps) {
  const [showFinished, setShowFinished] = useState(false);
  const [search, setSearch] = useState("");
  const finishedCount = applications.filter((application) => !isInDefaultList(application)).length;
  const visible = applications.filter(
    (application) =>
      (showFinished || isInDefaultList(application)) && matchesSearch(application, search),
  );

  return (
    <>
      <div className="flex gap-2">
        <Input
          type="search"
          aria-label="Search"
          placeholder="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Link
          href="/?new"
          aria-label="New Application"
          className={buttonVariants({ size: "icon" })}
        >
          <Plus />
        </Link>
      </div>
      <Label className="px-2 text-xs font-normal text-muted-foreground">
        <Checkbox checked={showFinished} onCheckedChange={setShowFinished} />
        Show finished ({finishedCount})
      </Label>
      <nav aria-label="Applications">
        <ul className="flex flex-col gap-0.5">
          {visible.map((application) => (
            <li key={application.id}>
              <ApplicationRow
                application={application}
                stage={currentStage(application.stageChanges)}
                daysSince={daysSince(application.stageChanges, today)}
                selected={application.id === selectedId}
              />
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
