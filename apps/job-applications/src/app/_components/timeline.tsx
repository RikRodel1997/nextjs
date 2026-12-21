"use client";

import { Button } from "@repo/ui/components/button";
import { ConfirmDialog } from "@repo/ui/components/confirm-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import type { Stage } from "../../lib/stage-rules";
import { deleteStageChange, updateStageChange } from "../actions";
import { StageBadge } from "./stage-badge";
import { StageChangeForm } from "./stage-change-form";

type TimelineStageChange = {
  id: string;
  stage: Stage;
  date: string;
  note: string | null;
};

type TimelineProps = {
  stageChanges: TimelineStageChange[];
  today: string;
};

export function Timeline({ stageChanges, today }: TimelineProps) {
  const [current] = stageChanges;
  return (
    <ol aria-label="Timeline" className="flex flex-col gap-2">
      {stageChanges.map((stageChange) => (
        <TimelineEntry
          key={stageChange.id}
          stageChange={stageChange}
          current={stageChange === current}
          onlyOne={stageChanges.length === 1}
          today={today}
        />
      ))}
    </ol>
  );
}

type TimelineEntryProps = {
  stageChange: TimelineStageChange;
  current: boolean;
  onlyOne: boolean;
  today: string;
};

function TimelineEntry({ stageChange, current, onlyOne, today }: TimelineEntryProps) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="rounded-md border p-2">
        <StageChangeEditor
          stageChange={stageChange}
          today={today}
          onDone={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="flex items-start gap-3 text-sm">
      <span className="w-24 shrink-0 tabular-nums text-muted-foreground">{stageChange.date}</span>
      <div className="flex-1">
        <StageBadge stage={stageChange.stage} />
        {current && <span className="ml-2 text-xs text-muted-foreground">current</span>}
        {stageChange.note && <p className="mt-0.5 text-muted-foreground">{stageChange.note}</p>}
      </div>
      <div className="flex">
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label="Edit Stage change"
          onClick={() => setEditing(true)}
        >
          <Pencil />
        </Button>
        <DeleteStageChange stageChange={stageChange} onlyOne={onlyOne} />
      </div>
    </li>
  );
}

function DeleteStageChange({
  stageChange,
  onlyOne,
}: {
  stageChange: TimelineStageChange;
  onlyOne: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const remove = () => startTransition(() => deleteStageChange(stageChange.id));

  return (
    <ConfirmDialog
      trigger={
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label="Delete Stage change"
          disabled={onlyOne || pending}
          title={onlyOne ? "An Application keeps at least one Stage change" : undefined}
        >
          <Trash2 />
        </Button>
      }
      title="Delete this Stage change?"
      description={`The ${stageChange.stage} Stage change of ${stageChange.date} will be removed from the timeline.`}
      confirmLabel="Delete"
      onConfirm={remove}
    />
  );
}

type StageChangeEditorProps = {
  stageChange: TimelineStageChange;
  today: string;
  onDone: () => void;
};

function StageChangeEditor({ stageChange, today, onDone }: StageChangeEditorProps) {
  // Saving refreshes the props before the editor closes; keep the defaults it opened with.
  const [initial] = useState(stageChange);

  return (
    <StageChangeForm
      label="Edit Stage change"
      initial={initial}
      notePlaceholder="Note (optional)"
      today={today}
      save={(formData) => updateStageChange(stageChange.id, formData)}
      onSaved={onDone}
    >
      {(pending) => (
        <>
          <Button type="submit" size="sm" disabled={pending}>
            Save
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={onDone}>
            Cancel
          </Button>
        </>
      )}
    </StageChangeForm>
  );
}
