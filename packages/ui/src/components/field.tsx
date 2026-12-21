import { cn } from "cn";
import type * as React from "react";
import { Label } from "./label";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
};

function fieldErrorId(id: string) {
  return `${id}-error`;
}

function Field({ id, label, error, className, children }: FieldProps) {
  return (
    <div data-slot="field" className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={fieldErrorId(id)} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function FormErrors({ errors }: { errors: Partial<Record<string, string>> }) {
  const messages = Object.values(errors).filter(Boolean);
  if (messages.length === 0) return null;
  return (
    <ul data-slot="form-errors" className="text-xs text-destructive">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}

export { Field, FormErrors, fieldErrorId };
