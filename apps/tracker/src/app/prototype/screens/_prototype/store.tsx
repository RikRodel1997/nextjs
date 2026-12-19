"use client";

import { createContext, useContext, useState } from "react";
import {
  type Application,
  type ApplicationFields,
  nextId,
  nextSeq,
  type Stage,
  type StageChange,
  seed,
} from "./data";

type NewChange = { stage: Stage; date: string; note: string };

const useTrackerState = () => {
  const [apps, setApps] = useState<Application[]>(seed);

  const patch = (id: string, fn: (a: Application) => Application) =>
    setApps((all) => all.map((a) => (a.id === id ? fn(a) : a)));

  return {
    apps,
    addApplication: (fields: ApplicationFields, first: NewChange) => {
      const id = nextId();
      setApps((all) => [
        ...all,
        { ...fields, id, attachments: [], stageChanges: [{ ...first, id: nextId(), seq: nextSeq() }] },
      ]);
      return id;
    },
    updateApplication: (id: string, fields: Partial<ApplicationFields>) => patch(id, (a) => ({ ...a, ...fields })),
    deleteApplication: (id: string) => setApps((all) => all.filter((a) => a.id !== id)),
    addStageChange: (id: string, c: NewChange) =>
      patch(id, (a) => ({ ...a, stageChanges: [...a.stageChanges, { ...c, id: nextId(), seq: nextSeq() }] })),
    updateStageChange: (id: string, changeId: string, c: Partial<StageChange>) =>
      patch(id, (a) => ({ ...a, stageChanges: a.stageChanges.map((s) => (s.id === changeId ? { ...s, ...c } : s)) })),
    deleteStageChange: (id: string, changeId: string) =>
      patch(id, (a) => ({ ...a, stageChanges: a.stageChanges.filter((s) => s.id !== changeId) })),
    addAttachments: (id: string, files: FileList) =>
      patch(id, (a) => ({
        ...a,
        attachments: [
          ...a.attachments,
          ...[...files].map((f) => ({ id: nextId(), name: f.name, url: URL.createObjectURL(f) })),
        ],
      })),
    deleteAttachment: (id: string, attachmentId: string) =>
      patch(id, (a) => ({ ...a, attachments: a.attachments.filter((f) => f.id !== attachmentId) })),
  };
};

type Tracker = ReturnType<typeof useTrackerState>;
const TrackerContext = createContext<Tracker | null>(null);

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  return <TrackerContext value={useTrackerState()}>{children}</TrackerContext>;
}

export const useTracker = () => useContext(TrackerContext) as Tracker;
