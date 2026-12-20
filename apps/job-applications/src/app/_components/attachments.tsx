"use client";

import { Button } from "@repo/ui/components/button";
import { ConfirmDialog } from "@repo/ui/components/confirm-dialog";
import { DropZone } from "@repo/ui/components/drop-zone";
import { FileText, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { maxAttachmentMegabytes } from "../../lib/attachment-limit";
import { addAttachments, deleteAttachment } from "../actions";

type AttachmentSummary = { id: string; fileName: string };

type AttachmentsProps = {
  applicationId: string;
  attachments: AttachmentSummary[];
};

async function addAttachment(applicationId: string, file: File) {
  if (file.size > maxAttachmentMegabytes * 1024 * 1024) {
    return `${file.name} is larger than ${maxAttachmentMegabytes} MB`;
  }
  const formData = new FormData();
  formData.append("files", file);
  try {
    const { refused } = await addAttachments(applicationId, formData);
    return refused.length > 0 ? `${file.name} is not a PDF` : undefined;
  } catch {
    return `${file.name} could not be added`;
  }
}

export function Attachments({ applicationId, attachments }: AttachmentsProps) {
  const [problems, setProblems] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  const add = (files: File[]) => {
    if (files.length === 0) return;
    startTransition(async () => {
      const found: string[] = [];
      for (const file of files) {
        const problem = await addAttachment(applicationId, file);
        if (problem) found.push(problem);
      }
      setProblems(found);
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {attachments.length === 0 ? (
        <p className="text-sm text-muted-foreground">No Attachments.</p>
      ) : (
        <ul aria-label="Attachments" className="flex flex-col gap-1">
          {attachments.map((attachment) => (
            <AttachmentRow key={attachment.id} attachment={attachment} />
          ))}
        </ul>
      )}
      <DropZone
        aria-label="Add PDFs"
        accept="application/pdf"
        multiple
        disabled={pending}
        onFiles={add}
      >
        Drop PDFs here or click to add
      </DropZone>
      {problems.length > 0 && (
        <ul role="alert" className="text-sm text-destructive">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AttachmentRow({ attachment }: { attachment: AttachmentSummary }) {
  const [pending, startTransition] = useTransition();
  const remove = () => startTransition(() => deleteAttachment(attachment.id));

  return (
    <li className="flex items-center gap-2 text-sm">
      <FileText className="size-4 shrink-0 text-red-600" />
      <a
        href={`/attachments/${attachment.id}`}
        download={attachment.fileName}
        className="min-w-0 flex-1 truncate hover:underline"
      >
        {attachment.fileName}
      </a>
      <ConfirmDialog
        trigger={
          <Button size="icon-xs" variant="ghost" aria-label="Delete Attachment" disabled={pending}>
            <Trash2 />
          </Button>
        }
        title="Delete this Attachment?"
        description={`${attachment.fileName} will be removed permanently.`}
        confirmLabel="Delete"
        onConfirm={remove}
      />
    </li>
  );
}
