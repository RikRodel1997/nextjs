"use client";

import { Button } from "@repo/ui/components/button";
import { ConfirmDialog } from "@repo/ui/components/confirm-dialog";
import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import type { ApplicationSummary } from "../../lib/applications";
import { deleteApplication } from "../actions";

export function DeleteApplication({ application }: { application: ApplicationSummary }) {
  const [pending, startTransition] = useTransition();
  const remove = () => startTransition(() => deleteApplication(application.id));

  return (
    <ConfirmDialog
      trigger={
        <Button variant="destructive" size="sm" className="self-start" disabled={pending}>
          <Trash2 />
          Delete Application
        </Button>
      }
      title="Delete this Application?"
      description={`Permanently delete ${application.company} – ${application.vacancyTitle}, with its Stage changes and Attachments?`}
      confirmLabel="Delete"
      onConfirm={remove}
    />
  );
}
