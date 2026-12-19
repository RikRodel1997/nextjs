"use client";

import { Button } from "@repo/ui/components/button";
import { Download, FileText, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  type Application,
  type ApplicationFields,
  CHANNELS,
  type Channel,
  emptyFields,
  STAGES,
  type Stage,
  type StageChange,
  sortedHistory,
  today,
} from "./data";
import { useTracker } from "./store";

export const input =
  "w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring/40";

const stageColor: Record<Stage, string> = {
  saved: "bg-slate-100 text-slate-700",
  applied: "bg-blue-100 text-blue-800",
  interviewing: "bg-amber-100 text-amber-800",
  offer: "bg-violet-100 text-violet-800",
  accepted: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  withdrawn: "bg-zinc-200 text-zinc-700",
};

export function StageBadge({ stage }: { stage: Stage }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${stageColor[stage]}`}>{stage}</span>;
}

export function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
      {text}
      {children}
    </label>
  );
}

export function StageSelect({ value, onChange }: { value: Stage; onChange: (s: Stage) => void }) {
  return (
    <select className={input} value={value} onChange={(e) => onChange(e.target.value as Stage)}>
      {STAGES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}

type ChangeDraft = { stage: Stage; date: string; note: string };

export function StageChangeForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: ChangeDraft;
  submitLabel: string;
  onSubmit: (c: ChangeDraft) => void;
  onCancel?: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  return (
    <form
      className="grid grid-cols-[1fr_auto] gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(draft);
      }}
    >
      <StageSelect value={draft.stage} onChange={(stage) => setDraft({ ...draft, stage })} />
      <input
        type="date"
        className={input}
        max={today()}
        value={draft.date}
        onChange={(e) => setDraft({ ...draft, date: e.target.value })}
      />
      <input
        className={`${input} col-span-2`}
        placeholder="Note (optional)"
        value={draft.note}
        onChange={(e) => setDraft({ ...draft, note: e.target.value })}
      />
      <div className="col-span-2 flex gap-2">
        <Button type="submit" size="sm">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export function HistoryList({ app, newestFirst = true }: { app: Application; newestFirst?: boolean }) {
  const { updateStageChange, deleteStageChange } = useTracker();
  const [editing, setEditing] = useState<string | null>(null);
  const history = sortedHistory(app);
  const ordered = newestFirst ? [...history].reverse() : history;
  const current = history.at(-1)?.id;

  return (
    <ol className="flex flex-col gap-2">
      {ordered.map((c: StageChange) =>
        editing === c.id ? (
          <li key={c.id} className="rounded-md border p-2">
            <StageChangeForm
              initial={c}
              submitLabel="Save"
              onCancel={() => setEditing(null)}
              onSubmit={(d) => {
                updateStageChange(app.id, c.id, d);
                setEditing(null);
              }}
            />
          </li>
        ) : (
          <li key={c.id} className="group flex items-start gap-3 text-sm">
            <span className="w-24 shrink-0 tabular-nums text-muted-foreground">{c.date}</span>
            <div className="flex-1">
              <StageBadge stage={c.stage} />
              {c.id === current && <span className="ml-2 text-xs text-muted-foreground">current</span>}
              {c.note && <p className="mt-0.5 text-muted-foreground">{c.note}</p>}
            </div>
            <div className="flex opacity-0 group-hover:opacity-100">
              <Button size="icon-xs" variant="ghost" aria-label="Edit Stage change" onClick={() => setEditing(c.id)}>
                <Pencil />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label="Delete Stage change"
                disabled={app.stageChanges.length === 1}
                title={app.stageChanges.length === 1 ? "An Application keeps at least one Stage change" : undefined}
                onClick={() => confirm("Delete this Stage change?") && deleteStageChange(app.id, c.id)}
              >
                <Trash2 />
              </Button>
            </div>
          </li>
        ),
      )}
    </ol>
  );
}

export function AttachmentList({ app, dropZone = false }: { app: Application; dropZone?: boolean }) {
  const { addAttachments, deleteAttachment } = useTracker();
  const [over, setOver] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      {app.attachments.length === 0 && <p className="text-sm text-muted-foreground">No Attachments.</p>}
      <ul className="flex flex-col gap-1">
        {app.attachments.map((f) => (
          <li key={f.id} className="flex items-center gap-2 text-sm">
            <FileText className="size-4 text-red-600" />
            <a href={f.url} download={f.name} className="flex-1 truncate hover:underline">
              {f.name}
            </a>
            <a href={f.url} download={f.name} aria-label="Download">
              <Download className="size-4" />
            </a>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label="Delete Attachment"
              onClick={() => confirm(`Delete ${f.name}?`) && deleteAttachment(app.id, f.id)}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          addAttachments(app.id, e.dataTransfer.files);
        }}
        className={
          dropZone
            ? `cursor-pointer rounded-md border-2 border-dashed p-4 text-center text-sm text-muted-foreground ${over ? "border-primary bg-muted" : ""}`
            : "cursor-pointer self-start text-sm text-primary hover:underline"
        }
      >
        {dropZone ? "Drop PDFs here or click to add" : "+ Add PDF"}
        <input
          type="file"
          accept="application/pdf"
          multiple
          hidden
          onChange={(e) => e.target.files && addAttachments(app.id, e.target.files)}
        />
      </label>
    </div>
  );
}

export function FieldsEditor({
  value,
  onChange,
  compact = false,
}: {
  value: ApplicationFields;
  onChange: (f: ApplicationFields) => void;
  compact?: boolean;
}) {
  const set = (k: keyof ApplicationFields) => (e: { target: { value: string } }) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <div className="grid grid-cols-2 gap-3">
      <Label text="Company *">
        <input className={input} required value={value.company} onChange={set("company")} />
      </Label>
      <Label text="Vacancy title *">
        <input className={input} required value={value.title} onChange={set("title")} />
      </Label>
      <Label text="Channel *">
        <select className={input} value={value.channel} onChange={(e) => onChange({ ...value, channel: e.target.value as Channel })}>
          {CHANNELS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Label>
      {!compact && (
        <>
          <Label text="Channel detail">
            <input className={input} placeholder='e.g. "LinkedIn", "Jan at Brunel"' value={value.channelDetail} onChange={set("channelDetail")} />
          </Label>
          <Label text="Link">
            <input className={input} type="url" placeholder="https://" value={value.link} onChange={set("link")} />
          </Label>
          <Label text="Location">
            <input className={input} placeholder="e.g. Hybrid, Utrecht" value={value.location} onChange={set("location")} />
          </Label>
          <div className="col-span-2">
            <Label text="Notes">
              <textarea className={input} rows={4} value={value.notes} onChange={set("notes")} />
            </Label>
          </div>
        </>
      )}
    </div>
  );
}

export function NewApplicationForm({
  defaultStage = "applied",
  compact = false,
  onCreated,
  onCancel,
}: {
  defaultStage?: Stage;
  compact?: boolean;
  onCreated: (id: string) => void;
  onCancel: () => void;
}) {
  const { addApplication } = useTracker();
  const [fields, setFields] = useState(emptyFields);
  const [first, setFirst] = useState<ChangeDraft>({ stage: defaultStage, date: today(), note: "" });
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onCreated(addApplication(fields, first));
      }}
    >
      <FieldsEditor value={fields} onChange={setFields} compact={compact} />
      {!compact && (
        <div className="grid grid-cols-2 gap-3">
          <Label text="First Stage">
            <StageSelect value={first.stage} onChange={(stage) => setFirst({ ...first, stage })} />
          </Label>
          <Label text="On">
            <input type="date" className={input} max={today()} value={first.date} onChange={(e) => setFirst({ ...first, date: e.target.value })} />
          </Label>
        </div>
      )}
      <div className="flex gap-2">
        <Button type="submit">Add Application</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function EditableFields({ app }: { app: Application }) {
  const { updateApplication } = useTracker();
  return <FieldsEditor value={app} onChange={(f) => updateApplication(app.id, f)} />;
}

export function DeleteApplication({ app, onDeleted }: { app: Application; onDeleted: () => void }) {
  const { deleteApplication } = useTracker();
  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={() => {
        if (confirm(`Permanently delete ${app.company} – ${app.title}, with its Stage changes and Attachments?`)) {
          deleteApplication(app.id);
          onDeleted();
        }
      }}
    >
      <Trash2 /> Delete Application
    </Button>
  );
}

export function Overlay({ children, onClose, side = false }: { children: React.ReactNode; onClose: () => void; side?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex bg-black/30" onClick={onClose} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div
        className={
          side
            ? "ml-auto h-full w-full max-w-xl overflow-y-auto bg-background p-6 shadow-xl"
            : "m-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-background p-6 shadow-xl"
        }
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
