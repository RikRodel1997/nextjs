"use client";

import { Button } from "@repo/ui/components/button";
import { ExternalLink, Plus, X } from "lucide-react";
import { useState } from "react";
import { type Application, currentChange, daysSince, isFinished, STAGES, today } from "./data";
import {
  AttachmentList,
  DeleteApplication,
  EditableFields,
  HistoryList,
  input,
  NewApplicationForm,
  Overlay,
  StageBadge,
  StageChangeForm,
} from "./shared";
import { useTracker } from "./store";

export const name = "Table + side drawer";

type Filter = "active" | "finished" | "all";

export function VariantA() {
  const { apps } = useTracker();
  const [filter, setFilter] = useState<Filter>("active");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const counts = {
    active: apps.filter((a) => !isFinished(a)).length,
    finished: apps.filter(isFinished).length,
    all: apps.length,
  };
  const rows = apps
    .filter((a) => (filter === "all" ? true : filter === "finished" ? isFinished(a) : !isFinished(a)))
    .filter((a) => `${a.company} ${a.title}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => currentChange(b).date.localeCompare(currentChange(a).date));
  const open = apps.find((a) => a.id === openId);

  return (
    <div className="mx-auto max-w-6xl p-8">
      <header className="mb-6 flex items-center gap-4">
        <h1 className="text-2xl font-semibold">Applications</h1>
        <div className="ml-auto flex gap-2">
          <input className={`${input} w-64`} placeholder="Search company or vacancy" value={query} onChange={(e) => setQuery(e.target.value)} />
          <Button onClick={() => setAdding(true)}>
            <Plus /> New Application
          </Button>
        </div>
      </header>

      <div className="mb-3 flex gap-1 border-b">
        {(["active", "finished", "all"] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm capitalize ${filter === f ? "border-primary font-medium" : "border-transparent text-muted-foreground"}`}
          >
            {f} <span className="text-muted-foreground">({counts[f]})</span>
          </button>
        ))}
      </div>

      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th className="py-2">Company</th>
            <th>Vacancy</th>
            <th>Channel</th>
            <th>Stage</th>
            <th>Since</th>
            <th className="text-right">Days</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => {
            const c = currentChange(a);
            return (
              <tr key={a.id} onClick={() => setOpenId(a.id)} className={`cursor-pointer border-t hover:bg-muted ${openId === a.id ? "bg-muted" : ""}`}>
                <td className="py-2 font-medium">{a.company}</td>
                <td>{a.title}</td>
                <td className="text-muted-foreground">
                  {a.channel}
                  {a.channelDetail && ` · ${a.channelDetail}`}
                </td>
                <td>
                  <StageBadge stage={c.stage} />
                </td>
                <td className="tabular-nums text-muted-foreground">{c.date}</td>
                <td className="text-right tabular-nums">{daysSince(c.date)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && <p className="py-8 text-center text-muted-foreground">Nothing here.</p>}

      {adding && (
        <Overlay onClose={() => setAdding(false)}>
          <h2 className="mb-4 text-lg font-semibold">New Application</h2>
          <NewApplicationForm
            onCancel={() => setAdding(false)}
            onCreated={(id) => {
              setAdding(false);
              setOpenId(id);
            }}
          />
        </Overlay>
      )}

      {open && (
        <Overlay side onClose={() => setOpenId(null)}>
          <Drawer app={open} onClose={() => setOpenId(null)} />
        </Overlay>
      )}
    </div>
  );
}

function Drawer({ app, onClose }: { app: Application; onClose: () => void }) {
  const { addStageChange } = useTracker();
  const [custom, setCustom] = useState(false);
  const current = currentChange(app).stage;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <h2 className="text-xl font-semibold">{app.company}</h2>
          <p className="text-muted-foreground">
            {app.title}
            {app.link && (
              <a href={app.link} target="_blank" rel="noreferrer" className="ml-2 inline-flex">
                <ExternalLink className="size-4" />
              </a>
            )}
          </p>
        </div>
        <Button size="icon-sm" variant="ghost" onClick={onClose} aria-label="Close">
          <X />
        </Button>
      </div>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Move to Stage (dated today)</h3>
        <div className="flex flex-wrap gap-1">
          {STAGES.filter((s) => s !== current).map((s) => (
            <Button key={s} size="xs" variant="outline" className="capitalize" onClick={() => addStageChange(app.id, { stage: s, date: today(), note: "" })}>
              {s}
            </Button>
          ))}
          <Button size="xs" variant="link" onClick={() => setCustom(!custom)}>
            other date / note…
          </Button>
        </div>
        {custom && (
          <div className="mt-2 rounded-md border p-3">
            <StageChangeForm
              initial={{ stage: current, date: today(), note: "" }}
              submitLabel="Log Stage change"
              onCancel={() => setCustom(false)}
              onSubmit={(c) => {
                addStageChange(app.id, c);
                setCustom(false);
              }}
            />
          </div>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">History</h3>
        <HistoryList app={app} />
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Attachments</h3>
        <AttachmentList app={app} />
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Details</h3>
        <EditableFields app={app} />
      </section>

      <div className="border-t pt-4">
        <DeleteApplication app={app} onDeleted={onClose} />
      </div>
    </div>
  );
}
