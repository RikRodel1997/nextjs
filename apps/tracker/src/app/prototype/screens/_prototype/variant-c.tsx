"use client";

import { Button } from "@repo/ui/components/button";
import { ExternalLink, Plus } from "lucide-react";
import { useState } from "react";
import { type Application, currentChange, daysSince, isFinished, type Stage, STAGES, today } from "./data";
import { AttachmentList, DeleteApplication, EditableFields, HistoryList, input, NewApplicationForm, StageBadge } from "./shared";
import { useTracker } from "./store";

export const name = "Inbox list + timeline page";

export function VariantC() {
  const { apps } = useTracker();
  const [selected, setSelected] = useState<string | "new" | null>(apps[0]?.id ?? null);
  const [showFinished, setShowFinished] = useState(false);
  const [query, setQuery] = useState("");

  const finishedCount = apps.filter(isFinished).length;
  const list = apps
    .filter((a) => showFinished || !isFinished(a))
    .filter((a) => `${a.company} ${a.title}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => {
      const ca = currentChange(a);
      const cb = currentChange(b);
      return cb.date.localeCompare(ca.date) || cb.seq - ca.seq;
    });
  const app = apps.find((a) => a.id === selected);

  const row = (a: Application) => (
    <li key={a.id}>
      <button
        type="button"
        onClick={() => setSelected(a.id)}
        className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${selected === a.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{a.company}</span>
          <span className="block truncate text-xs opacity-70">{a.title}</span>
        </span>
        <StageBadge stage={currentChange(a).stage} />
        <span className="w-7 text-right text-xs opacity-60">{daysSince(currentChange(a).date)}d</span>
      </button>
    </li>
  );

  return (
    <div className="grid h-screen grid-cols-[320px_1fr]">
      <aside className="flex flex-col gap-3 overflow-y-auto border-r p-4 pb-20">
        <div className="flex gap-2">
          <input className={input} placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
          <Button size="icon" onClick={() => setSelected("new")} aria-label="New Application">
            <Plus />
          </Button>
        </div>
        <label className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
          <input type="checkbox" checked={showFinished} onChange={(e) => setShowFinished(e.target.checked)} />
          Show finished ({finishedCount})
        </label>
        <ul className="flex flex-col gap-0.5">{list.map(row)}</ul>
      </aside>

      <main className="overflow-y-auto p-8 pb-24">
        {selected === "new" ? (
          <div className="max-w-2xl">
            <h1 className="mb-6 text-2xl font-semibold">New Application</h1>
            <NewApplicationForm defaultStage="saved" onCancel={() => setSelected(apps[0]?.id ?? null)} onCreated={setSelected} />
          </div>
        ) : app ? (
          <Page key={app.id} app={app} onDeleted={() => setSelected(null)} />
        ) : (
          <p className="text-muted-foreground">Pick an Application.</p>
        )}
      </main>
    </div>
  );
}

function Page({ app, onDeleted }: { app: Application; onDeleted: () => void }) {
  const { addStageChange } = useTracker();
  const current = currentChange(app).stage;
  const [stage, setStage] = useState<Stage>(current);
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");

  return (
    <div className="grid max-w-5xl grid-cols-[1fr_320px] gap-10">
      <div>
        <h1 className="text-3xl font-semibold">{app.company}</h1>
        <p className="mb-6 text-lg text-muted-foreground">
          {app.title}
          {app.link && (
            <a href={app.link} target="_blank" rel="noreferrer" className="ml-2 inline-flex">
              <ExternalLink className="size-4" />
            </a>
          )}
        </p>

        <form
          className="mb-6 rounded-xl border bg-muted/40 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            addStageChange(app.id, { stage, date, note });
            setNote("");
          }}
        >
          <p className="mb-2 text-sm font-medium">What happened?</p>
          <div className="mb-2 flex flex-wrap gap-1">
            {STAGES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStage(s)}
                className={`rounded-full border px-3 py-1 text-xs capitalize ${stage === s ? "border-primary bg-primary text-primary-foreground" : "bg-background"}`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={input} placeholder="Note, e.g. 'Second round with CTO'" value={note} onChange={(e) => setNote(e.target.value)} />
            <input type="date" className={`${input} w-40`} max={today()} value={date} onChange={(e) => setDate(e.target.value)} />
            <Button type="submit">Log</Button>
          </div>
        </form>

        <h2 className="mb-3 text-sm font-semibold uppercase text-muted-foreground">Timeline</h2>
        <HistoryList app={app} />
      </div>

      <div className="flex flex-col gap-6">
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase text-muted-foreground">Attachments</h2>
          <AttachmentList app={app} dropZone />
        </section>
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase text-muted-foreground">Details</h2>
          <EditableFields app={app} />
        </section>
        <DeleteApplication app={app} onDeleted={onDeleted} />
      </div>
    </div>
  );
}
