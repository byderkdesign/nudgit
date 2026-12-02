"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/server/actions/auth";
import { initialFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initialFormState);

  if (state.status === "success") {
    return (
      <Alert tone="success">
        <p className="font-medium">Check je inbox</p>
        <p className="mt-1">{state.message}</p>
      </Alert>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {state.message && <Alert>{state.message}</Alert>}
      <Field
        label="E-mailadres"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        autoFocus
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Button type="submit" pending={pending} className="mt-2 w-full">
        {pending ? "Versturen…" : "Stuur resetlink"}
      </Button>
    </form>
  );
}
