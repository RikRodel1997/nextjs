"use client";

import { Button } from "@repo/ui/components/button";
import { useState } from "react";
import type { Stage } from "../../lib/stage-rules";
import { logStageChange } from "../actions";
import { StageChangeForm } from "./stage-change-form";

type WhatHappenedFormProps = {
  applicationId: string;
  currentStage: Stage;
  today: string;
};

export function WhatHappenedForm({ applicationId, currentStage, today }: WhatHappenedFormProps) {
  const [saves, setSaves] = useState(0);
  const [touched, setTouched] = useState(false);
  const [initialStage, setInitialStage] = useState(currentStage);
  if (!touched && initialStage !== currentStage) setInitialStage(currentStage);

  return (
    <StageChangeForm
      key={`${saves}-${initialStage}`}
      label="What happened?"
      heading="What happened?"
      initial={{ stage: initialStage, date: today }}
      notePlaceholder="Note, e.g. 'Second round with CTO'"
      today={today}
      save={(formData) => logStageChange(applicationId, formData)}
      onChange={() => setTouched(true)}
      onSaved={() => {
        setSaves((count) => count + 1);
        setTouched(false);
      }}
      className="mb-6 rounded-xl border bg-muted/40 p-4"
    >
      {(pending) => (
        <Button type="submit" disabled={pending}>
          Log
        </Button>
      )}
    </StageChangeForm>
  );
}
