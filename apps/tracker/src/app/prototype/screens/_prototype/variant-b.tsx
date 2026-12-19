"use client";

import { Button } from "@repo/ui/components/button";
import { ChevronsLeft, ChevronsRight, Plus, X } from "lucide-react";
import { useState } from "react";
import { ACTIVE_STAGES, type Application, currentChange, daysSince, FINISHED_STAGES, type Stage, STAGES, today } from "./data";
import { AttachmentList, DeleteApplication, EditableFields, HistoryList, NewApplicationForm, Overlay, StageBadge, StageChangeForm } from "./shared";
import { useTracker } from "./store";

export const name = "Board, columns per Stage";

export function VariantB() {
  const { apps, addStageChange } = useTracker();
  const [showFinished, setShowFinished] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [addingIn, setAddingIn] = useState<Stage | null>(null);
  const [dragOver, setDragOver] = useState<Stage | null>(null);

  const inStage = (s: Stage) =>
    apps.filter((a) => currentChange(a).stage === s).sort((a, b) => currentChange(b).date.localeCompare(currentChange(a).date));
  const finishedCount = apps.filter((a) => FINISHED_STAGES.includes(currentChange(a).stage)).length;
  const columns = showFinished ? STAGES : ACTIVE_STAGES;
  const open = apps.find((a) => a.id === openId);

  const drop = (stage: Stage, id: string) => {
    const app = apps.find((a) => a.id === id);
    if (app && currentChange(app).stage !== stage) addStageChange(id, { stage, date: today(), note: "" });
  };

  return (
    <div className="flex h-screen flex-col p-6">
      <header className="mb-4 flex items-center gap-4">
        <h1 className="text-2xl font-semibold">Job search</h1>
        <p className="text-sm text-muted-foreground">Drag a card to another column to log a Stage change dated today.</p>
      </header>

      <div className="flex flex-1 gap-3 overflow-x-auto pb-16">
        {columns.map((s) => (
          <section
            key={s}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(s);
            }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => {
              setDragOver(null);
              drop(s, e.dataTransfer.getData("text/plain"));
            }}
            className={`flex w-64 shrink-0 flex-col rounded-xl p-2 ${FINISHED_STAGES.includes(s) ? "bg-zinc-100" : "bg-muted"} ${dragOver === s ? "ring-2 ring-primary" : ""}`}
          >
            <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold capitalize">
              {s} <span className="font-normal text-muted-foreground">{inStage(s).length}</span>
            </h2>
            <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
              {inStage(s).map((a) => (
                <Card key={a.id} app={a} onOpen={() => setOpenId(a.id)} />
              ))}
              {(s === "saved" || s === "applied") &&
                (addingIn === s ? (
                  <div className="rounded-lg bg-background p-2 shadow-sm">
                    <NewApplicationForm
                      compact
                      defaultStage={s}
                      onCancel={() => setAddingIn(null)}
                      onCreated={(id) => {
                        setAddingIn(null);
                        setOpenId(id);
                      }}
                    />
                  </div>
                ) : (
                  <button type="button" onClick={() => setAddingIn(s)} className="flex items-center gap-1 rounded-lg p-2 text-sm text-muted-foreground hover:bg-background">
                    <Plus className="size-4" /> Add
                  </button>
                ))}
            </div>
          </section>
        ))}

        <button
          type="button"
          onClick={() => setShowFinished(!showFinished)}
          onDragOver={(e) => {
            e.preventDefault();
            setShowFinished(true);
          }}
          className="flex w-10 shrink-0 flex-col items-center gap-2 rounded-xl bg-zinc-100 py-3 text-xs text-muted-foreground hover:bg-zinc-200"
          title={showFinished ? "Hide finished" : "Show finished"}
        >
          {showFinished ? <ChevronsLeft className="size-4" /> : <ChevronsRight className="size-4" />}
          <span className="[writing-mode:vertical-rl]">Finished ({finishedCount})</span>
        </button>
      </div>

      {open && (
        <Overlay onClose={() => setOpenId(null)}>
          <Detail app={open} onClose={() => setOpenId(null)} />
        </Overlay>
      )}
    </div>
  );
}

function Card({ app, onOpen }: { app: Application; onOpen: () => void }) {
  const c = currentChange(app);
  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", app.id)}
      onClick={onOpen}
      className="cursor-grab rounded-lg bg-background p-3 text-left shadow-sm hover:shadow-md active:cursor-grabbing"
    >
      <p className="font-medium">{app.company}</p>
      <p className="text-sm text-muted-foreground">{app.title}</p>
      <p className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{app.channelDetail || app.channel}</span>
        <span>{daysSince(c.date)}d</span>
      </p>
    </button>
  );
}

function Detail({ app, onClose }: { app: Application; onClose: () => void }) {
  const { addStageChange } = useTracker();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h2 className="text-xl font-semibold">
            {app.company} <StageBadge stage={currentChange(app).stage} />
          </h2>
          <p className="text-muted-foreground">{app.title}</p>
        </div>
        <Button size="icon-sm" variant="ghost" onClick={onClose} aria-label="Close">
          <X />
        </Button>
      </div>
      <div className="grid grid-cols-[3fr_2fr] gap-6">
        <section>
          <h3 className="mb-2 text-sm font-semibold">Details</h3>
          <EditableFields app={app} />
        </section>
        <div className="flex flex-col gap-6">
          <section>
            <h3 className="mb-2 text-sm font-semibold">Log a Stage change</h3>
            <StageChangeForm initial={{ stage: currentChange(app).stage, date: today(), note: "" }} submitLabel="Log" onSubmit={(c) => addStageChange(app.id, c)} />
          </section>
          <section>
            <h3 className="mb-2 text-sm font-semibold">History</h3>
            <HistoryList app={app} />
          </section>
          <section>
            <h3 className="mb-2 text-sm font-semibold">Attachments</h3>
            <AttachmentList app={app} />
          </section>
        </div>
      </div>
      <div className="border-t pt-4">
        <DeleteApplication app={app} onDeleted={onClose} />
      </div>
    </div>
  );
}
