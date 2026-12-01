"use client";

import { useActionState } from "react";
import { signUp } from "@/server/actions/auth";
import { initialFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, initialFormState);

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
        label="Naam"
        name="fullName"
        autoComplete="name"
        required
        autoFocus
        defaultValue={state.values?.fullName}
        error={state.fieldErrors?.fullName}
      />
      <Field
        label="E-mailadres"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Field
        label="Wachtwoord"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        hint="Minimaal 10 tekens. Een zin van een paar woorden werkt prima."
        error={state.fieldErrors?.password}
      />
      <Button type="submit" pending={pending} className="mt-2 w-full">
        {pending ? "Account aanmaken…" : "Account aanmaken"}
      </Button>
    </form>
  );
}
