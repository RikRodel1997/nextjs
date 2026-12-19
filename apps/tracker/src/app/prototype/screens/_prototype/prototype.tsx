"use client";

import { useSearchParams } from "next/navigation";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { currentChange } from "./data";
import { TrackerProvider, useTracker } from "./store";
import * as A from "./variant-a";
import * as B from "./variant-b";
import * as C from "./variant-c";

const variants = [
  { key: "A", name: A.name, View: A.VariantA },
  { key: "B", name: B.name, View: B.VariantB },
  { key: "C", name: C.name, View: C.VariantC },
];

export function Prototype() {
  const key = useSearchParams().get("variant") ?? "A";
  const { View } = variants.find((v) => v.key === key) ?? variants[0];
  return (
    <TrackerProvider>
      <View />
      <StatePanel />
      <PrototypeSwitcher variants={variants} />
    </TrackerProvider>
  );
}

function StatePanel() {
  const { apps } = useTracker();
  const state = apps.map((a) => ({
    company: a.company,
    current: currentChange(a).stage,
    stageChanges: a.stageChanges.map((c) => `${c.date} ${c.stage}${c.note ? ` (${c.note})` : ""}`),
    attachments: a.attachments.map((f) => f.name),
  }));
  return (
    <details className="fixed right-4 bottom-4 z-[100] max-h-[70vh] w-96 overflow-auto rounded-lg bg-zinc-900 p-2 text-xs text-zinc-100 shadow-xl">
      <summary className="cursor-pointer">Prototype state (in memory, resets on reload)</summary>
      <pre>{JSON.stringify(state, null, 2)}</pre>
    </details>
  );
}
