"use client";

import { Field, fieldErrorId } from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { Textarea } from "@repo/ui/components/textarea";
import { cn } from "@repo/ui/lib/utils";
import type { DetailErrors, FieldName } from "../../lib/application-details";
import { channelLabels } from "../../lib/channels";

const channelItems = Object.entries(channelLabels).map(([value, label]) => ({ value, label }));

const optionalInputs = [
  {
    name: "channelDetail",
    label: "Channel detail",
    placeholder: 'e.g. "LinkedIn", "Jan at Brunel"',
  },
  { name: "link", label: "Link", placeholder: "https://", type: "url" },
  { name: "location", label: "Location", placeholder: "e.g. Hybrid, Utrecht" },
] as const;

export type TextControl = HTMLInputElement | HTMLTextAreaElement;

type ApplicationFieldsProps = {
  idPrefix?: string;
  values?: Partial<Record<FieldName, string | null>>;
  errors: DetailErrors;
  onChannelChange?: (value: string) => void;
  onTextChange?: (name: FieldName, input: TextControl) => void;
  onTextBlur?: (name: FieldName, input: TextControl) => void;
  twoColumns?: boolean;
};

export function ApplicationFields({
  idPrefix = "",
  values = {},
  errors,
  onChannelChange,
  onTextChange,
  onTextBlur,
  twoColumns = false,
}: ApplicationFieldsProps) {
  const id = (name: FieldName) => `${idPrefix}${name}`;
  const control = (name: FieldName) => ({
    id: id(name),
    name,
    defaultValue: values[name] ?? undefined,
    onChange: (event: React.ChangeEvent<TextControl>) => onTextChange?.(name, event.currentTarget),
    onBlur: (event: React.FocusEvent<TextControl>) => onTextBlur?.(name, event.currentTarget),
  });
  const invalid = (name: keyof DetailErrors) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": fieldErrorId(id(name)) } : {};

  return (
    <div className={cn("grid gap-3", twoColumns && "sm:grid-cols-2")}>
      <Field id={id("company")} label="Company" error={errors.company}>
        <Input required {...control("company")} {...invalid("company")} />
      </Field>
      <Field id={id("vacancyTitle")} label="Vacancy title" error={errors.vacancyTitle}>
        <Input required {...control("vacancyTitle")} {...invalid("vacancyTitle")} />
      </Field>
      <Field id={id("channel")} label="Channel" error={errors.channel}>
        <Select
          name="channel"
          required
          items={channelItems}
          defaultValue={values.channel ?? undefined}
          onValueChange={(value) => onChannelChange?.(String(value ?? ""))}
        >
          <SelectTrigger id={id("channel")} className="w-full" {...invalid("channel")}>
            <SelectValue placeholder="Choose a Channel" />
          </SelectTrigger>
          <SelectContent>
            {channelItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {optionalInputs.map(({ name, label, ...input }) => (
        <Field key={name} id={id(name)} label={label}>
          <Input {...input} {...control(name)} />
        </Field>
      ))}
      <Field id={id("notes")} label="Notes" className={cn(twoColumns && "sm:col-span-2")}>
        <Textarea rows={4} {...control("notes")} />
      </Field>
    </div>
  );
}
