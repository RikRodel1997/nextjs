"use client";

import { FormErrors } from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import { PillGroup } from "@repo/ui/components/pill-group";
import { cn } from "@repo/ui/lib/utils";
import { useState, useTransition } from "react";
import { type Stage, stages } from "../../lib/stage-rules";
import type { StageChangeResult } from "../actions";

const stageOptions = stages.map((stage) => ({ value: stage, label: stage }));

type StageChangeFormProps = {
  label: string;
  heading?: string;
  initial: { stage: Stage; note?: string | null; date: string };
  notePlaceholder: string;
  today: string;
  save: (formData: FormData) => Promise<StageChangeResult>;
  onChange?: () => void;
  onSaved?: () => void;
  className?: string;
  children: (pending: boolean) => React.ReactNode;
};

export function StageChangeForm({
  label,
  heading,
  initial,
  notePlaceholder,
  today,
  save,
  onChange,
  onSaved,
  className,
  children,
}: StageChangeFormProps) {
  const [errors, setErrors] = useState<StageChangeResult["errors"]>({});
  const [pending, startTransition] = useTransition();

  return (
    <form
      aria-label={label}
      noValidate
      className={cn("flex flex-col gap-2", className)}
      onChange={onChange}
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await save(formData);
          setErrors(result.errors);
          if (Object.keys(result.errors).length === 0) onSaved?.();
        });
      }}
    >
      {heading && <p className="text-sm font-medium">{heading}</p>}
      <PillGroup
        name="stage"
        aria-label="Stage"
        defaultValue={initial.stage}
        options={stageOptions}
      />
      <div className="flex flex-wrap gap-2">
        <Input
          name="note"
          aria-label="Note"
          placeholder={notePlaceholder}
          defaultValue={initial.note ?? ""}
          className="min-w-40 flex-1"
        />
        <Input
          name="date"
          type="date"
          aria-label="Date"
          defaultValue={initial.date}
          max={today}
          aria-invalid={errors.date ? true : undefined}
          className="w-40"
        />
        {children(pending)}
      </div>
      <FormErrors errors={errors} />
    </form>
  );
}
