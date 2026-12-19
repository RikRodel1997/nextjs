"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

type PrototypeSwitcherProps = { variants: { key: string; name: string }[] };

export function PrototypeSwitcher({ variants }: PrototypeSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const index = Math.max(0, variants.findIndex((v) => v.key === params.get("variant")));
  const current = variants[index];

  const go = (step: number) => {
    const next = variants[(index + step + variants.length) % variants.length];
    const search = new URLSearchParams(params);
    search.set("variant", next.key);
    router.replace(`${pathname}?${search}`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full bg-fuchsia-700 px-2 py-1 text-sm text-white shadow-xl ring-2 ring-fuchsia-300">
      <button type="button" onClick={() => go(-1)} className="rounded-full p-1 hover:bg-fuchsia-600" aria-label="Previous variant">
        <ChevronLeft className="size-4" />
      </button>
      <span className="min-w-48 text-center font-medium">
        {current.key} ({current.name})
      </span>
      <button type="button" onClick={() => go(1)} className="rounded-full p-1 hover:bg-fuchsia-600" aria-label="Next variant">
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
