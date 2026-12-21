"use client";

import { Button, buttonVariants } from "@repo/ui/components/button";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { type ApplicationFormState, createApplication } from "../actions";
import { ApplicationFields } from "./application-fields";

const initialState: ApplicationFormState = { errors: {} };

export function NewApplicationForm() {
  const [{ errors }, formAction, pending] = useActionState(createApplication, initialState);

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        // A form action would reset the form, losing what was entered when saving is refused.
        startTransition(() => formAction(formData));
      }}
    >
      <ApplicationFields errors={errors} twoColumns />
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          Add Application
        </Button>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
