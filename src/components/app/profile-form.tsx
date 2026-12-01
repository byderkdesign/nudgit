"use client";

import { useActionState } from "react";
import { updateProfile } from "@/server/actions/profile";
import { initialFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function ProfileForm({ fullName, email }: { fullName: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfile, initialFormState);

  return (
    <form action={action} className="flex max-w-md flex-col gap-4" noValidate>
      {state.message && (
        <Alert tone={state.status === "success" ? "success" : "error"}>{state.message}</Alert>
      )}
      <Field
        label="Naam"
        name="fullName"
        autoComplete="name"
        required
        defaultValue={state.values?.fullName ?? fullName}
        error={state.fieldErrors?.fullName}
      />
      <Field label="E-mailadres" type="email" value={email} readOnly disabled />
      <div>
        <Button type="submit" pending={pending}>
          {pending ? "Opslaan…" : "Opslaan"}
        </Button>
      </div>
    </form>
  );
}
