"use client";

import { cn } from "cn";
import type * as React from "react";
import { useState } from "react";

type DropZoneProps = Omit<React.ComponentProps<"input">, "type" | "onChange" | "children"> & {
  children: React.ReactNode;
  onFiles: (files: File[]) => void;
};

function DropZone({ children, onFiles, className, disabled, ...props }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <label
      data-slot="drop-zone"
      data-dragging={dragging || undefined}
      className={cn(
        "block cursor-pointer rounded-lg border-2 border-dashed p-4 text-center text-sm text-muted-foreground transition-colors has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 data-dragging:border-primary data-dragging:bg-muted has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(!disabled);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) onFiles(Array.from(event.dataTransfer.files));
      }}
    >
      {children}
      <input
        type="file"
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          onFiles(Array.from(event.currentTarget.files ?? []));
          event.currentTarget.value = "";
        }}
        {...props}
      />
    </label>
  );
}

export { DropZone };
