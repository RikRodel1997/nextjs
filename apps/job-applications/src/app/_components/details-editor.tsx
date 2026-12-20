"use client";

import { FormErrors } from "@repo/ui/components/field";
import { startTransition, useRef, useState } from "react";
import type { DetailErrors, FieldName } from "../../lib/application-details";
import { updateApplicationDetail } from "../actions";
import { ApplicationFields, type TextControl } from "./application-fields";

type DetailsEditorProps = {
  application: { id: string } & Record<FieldName, string | null>;
};

const typingPause = 500;

export function DetailsEditor({ application }: DetailsEditorProps) {
  const [errors, setErrors] = useState<DetailErrors>({});
  const [deleted, setDeleted] = useState<string>();
  const typing = useRef(new Map<FieldName, ReturnType<typeof setTimeout>>());

  const restore = (name: FieldName, input: TextControl) => {
    input.value = input.defaultValue;
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const save = (name: FieldName, value: string, input?: TextControl) =>
    startTransition(async () => {
      const result = await updateApplicationDetail(application.id, name, value);
      const error = result.errors[name as keyof DetailErrors];
      setDeleted(result.deleted);
      if (error && input && input !== document.activeElement) restore(name, input);
      else setErrors((previous) => ({ ...previous, [name]: error }));
    });

  const stopTyping = (name: FieldName) => {
    const timer = typing.current.get(name);
    typing.current.delete(name);
    clearTimeout(timer);
    return timer !== undefined;
  };

  const saveAfterPause = (name: FieldName, input: TextControl) => {
    stopTyping(name);
    typing.current.set(
      name,
      setTimeout(() => {
        typing.current.delete(name);
        save(name, input.value, input);
      }, typingPause),
    );
  };

  const saveNow = (name: FieldName, input: TextControl) => {
    if (stopTyping(name)) save(name, input.value, input);
    else if (errors[name as keyof DetailErrors]) restore(name, input);
  };

  return (
    <>
      <ApplicationFields
        idPrefix="details-"
        values={application}
        errors={errors}
        onTextChange={saveAfterPause}
        onTextBlur={saveNow}
        onChannelChange={(value) => save("channel", value)}
      />
      <FormErrors errors={{ deleted }} />
    </>
  );
}
